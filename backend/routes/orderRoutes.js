const express = require("express");
const Order = require("../models/Order");
const MenuItem = require("../models/MenuItem");
const Restaurant = require("../models/Restaurant");
const authMiddleware = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/roleMiddleware");
const asyncHandler = require("../utils/asyncHandler");
const { canManageRestaurant } = require("../utils/restaurantAccess");
const { logAction } = require("../utils/actionHistory");

const router = express.Router();

const allowedTransitions = {
  placed: ["accepted", "cancelled"],
  accepted: ["preparing", "cancelled"],
  preparing: ["out_for_delivery", "cancelled"],
  out_for_delivery: ["delivered"],
  delivered: [],
  cancelled: []
};

router.post(
  "/",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const { items = [], deliveryAddress, paymentMethod = "cash_on_delivery", specialInstructions } = req.body;
    if (!items.length) return res.status(400).json({ message: "Cart is empty" });

    const ids = items.map((item) => item.menuItemId || item._id);
    const menuItems = await MenuItem.find({ _id: { $in: ids }, isAvailable: true });
    if (!menuItems.length) return res.status(400).json({ message: "No available items found" });

    const menuMap = new Map(menuItems.map((item) => [String(item._id), item]));
    const restaurantId = String(menuItems[0].restaurantId);
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const menuItem = menuMap.get(String(item.menuItemId || item._id));
      if (!menuItem) continue;
      if (String(menuItem.restaurantId) !== restaurantId) {
        return res.status(400).json({ message: "Order can contain items from one restaurant only" });
      }
      const quantity = Math.max(1, Number(item.quantity || item.qty || 1));
      subtotal += menuItem.price * quantity;
      orderItems.push({
        menuItemId: menuItem._id,
        name: menuItem.name,
        price: menuItem.price,
        quantity,
        isVeg: menuItem.isVeg,
        image: menuItem.image
      });
    }

    const totalAmount = subtotal + 39;
    const order = await Order.create({
      userId: req.user._id,
      restaurantId,
      items: orderItems,
      totalAmount,
      deliveryAddress,
      paymentMethod,
      paymentStatus: paymentMethod === "cash_on_delivery" ? "pending" : "paid",
      orderStatus: "placed",
      statusHistory: [{ status: "placed", updatedAt: new Date() }],
      customerAllergies: req.user.allergies || [],
      specialInstructions
    });

    const io = req.app.get("io");
    io?.to(`restaurant:${restaurantId}`).emit("orderCreated", { orderId: order._id, status: order.orderStatus });

    await logAction(req, {
      action: "order.created",
      entityType: "order",
      entityId: order._id,
      userId: order.userId,
      restaurantId,
      message: "Order placed",
      metadata: {
        totalAmount: order.totalAmount,
        itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0)
      }
    });

    res.status(201).json({ order });
  })
);

router.get(
  "/my",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const orders = await Order.find({ userId: req.user._id })
      .populate("restaurantId", "name logo address lat lng")
      .sort({ createdAt: -1 });
    res.json({ orders });
  })
);

router.get(
  "/:id",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id)
      .populate("restaurantId", "name logo bannerImage address lat lng")
      .populate("userId", "name email phone");
    if (!order) return res.status(404).json({ message: "Order not found" });

    const ownsOrder = String(order.userId._id || order.userId) === String(req.user._id);
    const canAdmin = await canManageRestaurant(req.user, order.restaurantId._id || order.restaurantId);
    if (!ownsOrder && !canAdmin && req.user.role !== "super_admin") {
      return res.status(403).json({ message: "Cannot view this order" });
    }

    res.json({ order });
  })
);

router.put(
  "/:id/status",
  authMiddleware,
  isAdmin,
  asyncHandler(async (req, res) => {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (!(await canManageRestaurant(req.user, order.restaurantId))) {
      return res.status(403).json({ message: "Cannot update this order" });
    }

    if (!allowedTransitions[order.orderStatus]?.includes(status)) {
      return res.status(400).json({ message: "Invalid status transition" });
    }

    const previousStatus = order.orderStatus;
    order.orderStatus = status;
    order.statusHistory.push({ status, updatedAt: new Date() });
    await order.save();

    const payload = { orderId: order._id, status };
    const io = req.app.get("io");
    io?.to(`order:${order._id}`).emit("orderStatusUpdated", payload);
    io?.to(`user:${order.userId}`).emit("orderStatusUpdated", payload);
    io?.to(`restaurant:${order.restaurantId}`).emit("orderStatusUpdated", payload);

    await logAction(req, {
      action: "order.status_updated",
      entityType: "order",
      entityId: order._id,
      userId: order.userId,
      restaurantId: order.restaurantId,
      message: `Order status changed from ${previousStatus} to ${status}`,
      metadata: { previousStatus, status }
    });

    res.json({ order });
  })
);

router.put(
  "/:id/cancel",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (String(order.userId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Cannot cancel this order" });
    }
    if (!["placed", "accepted"].includes(order.orderStatus)) {
      return res.status(400).json({ message: "This order can no longer be cancelled" });
    }

    const previousStatus = order.orderStatus;
    order.orderStatus = "cancelled";
    order.statusHistory.push({ status: "cancelled", updatedAt: new Date() });
    await order.save();

    req.app.get("io")?.to(`order:${order._id}`).emit("orderStatusUpdated", {
      orderId: order._id,
      status: "cancelled"
    });
    req.app.get("io")?.to(`user:${order.userId}`).emit("orderStatusUpdated", {
      orderId: order._id,
      status: "cancelled"
    });
    req.app.get("io")?.to(`restaurant:${order.restaurantId}`).emit("orderStatusUpdated", {
      orderId: order._id,
      status: "cancelled"
    });

    await logAction(req, {
      action: "order.cancelled",
      entityType: "order",
      entityId: order._id,
      userId: order.userId,
      restaurantId: order.restaurantId,
      message: "Order cancelled",
      metadata: { previousStatus, status: "cancelled" }
    });

    res.json({ order });
  })
);

module.exports = router;
