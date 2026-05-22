const express = require("express");
const User = require("../models/User");
const Restaurant = require("../models/Restaurant");
const Order = require("../models/Order");
const SupportTicket = require("../models/SupportTicket");
const Review = require("../models/Review");
const authMiddleware = require("../middleware/authMiddleware");
const { isSuperAdmin } = require("../middleware/roleMiddleware");
const asyncHandler = require("../utils/asyncHandler");
const { logAction } = require("../utils/actionHistory");

const router = express.Router();
router.use(authMiddleware, isSuperAdmin);

const dailySeries = (docs, field = "createdAt") =>
  Array.from({ length: 7 }).map((_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = date.toISOString().slice(0, 10);
    return {
      date: key.slice(5),
      count: docs.filter((doc) => doc[field].toISOString().slice(0, 10) === key).length
    };
  });

router.get(
  "/dashboard",
  asyncHandler(async (req, res) => {
    const [users, restaurants, orders] = await Promise.all([
      User.find({}).sort({ createdAt: -1 }),
      Restaurant.find({}).sort({ createdAt: -1 }),
      Order.find({}).sort({ createdAt: -1 })
    ]);

    res.json({
      stats: {
        totalUsers: users.length,
        totalRestaurants: restaurants.length,
        totalOrders: orders.length,
        totalRevenue: orders
          .filter((order) => order.orderStatus !== "cancelled")
          .reduce((sum, order) => sum + order.totalAmount, 0)
      },
      userChart: dailySeries(users),
      orderChart: dailySeries(orders)
    });
  })
);

router.get(
  "/users",
  asyncHandler(async (req, res) => {
    const { search } = req.query;
    const filter = search
      ? { $or: [{ name: new RegExp(search, "i") }, { email: new RegExp(search, "i") }] }
      : {};
    const users = await User.find(filter).select("-password").sort({ createdAt: -1 });
    res.json({ users });
  })
);

router.delete(
  "/users/:id",
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);
    await User.findByIdAndDelete(req.params.id);
    await logAction(req, {
      action: "superadmin.user_deleted",
      entityType: "user",
      entityId: req.params.id,
      userId: req.params.id,
      message: "User deleted",
      metadata: { email: user?.email, role: user?.role }
    });
    res.json({ message: "User deleted" });
  })
);

router.get(
  "/restaurants",
  asyncHandler(async (req, res) => {
    const restaurants = await Restaurant.find({})
      .populate("ownerId", "name email phone")
      .sort({ createdAt: -1 });
    res.json({ restaurants });
  })
);

router.put(
  "/restaurants/:id/approve",
  asyncHandler(async (req, res) => {
    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      { isApproved: req.body.isApproved ?? true },
      { new: true }
    );
    await logAction(req, {
      action: "superadmin.restaurant_approval_updated",
      entityType: "restaurant",
      entityId: restaurant?._id || req.params.id,
      restaurantId: restaurant?._id || req.params.id,
      message: "Restaurant approval updated",
      metadata: { isApproved: restaurant?.isApproved }
    });
    res.json({ restaurant });
  })
);

router.delete(
  "/restaurants/:id",
  asyncHandler(async (req, res) => {
    const restaurant = await Restaurant.findById(req.params.id);
    await Promise.all([
      Restaurant.findByIdAndDelete(req.params.id),
      Order.deleteMany({ restaurantId: req.params.id }),
      Review.deleteMany({ restaurantId: req.params.id })
    ]);
    await logAction(req, {
      action: "superadmin.restaurant_deleted",
      entityType: "restaurant",
      entityId: req.params.id,
      restaurantId: req.params.id,
      message: "Restaurant deleted",
      metadata: { name: restaurant?.name }
    });
    res.json({ message: "Restaurant deleted" });
  })
);

router.get(
  "/orders",
  asyncHandler(async (req, res) => {
    const { status, restaurant, user } = req.query;
    const filter = {};
    if (status) filter.orderStatus = status;
    if (restaurant) filter.restaurantId = restaurant;
    if (user) filter.userId = user;

    const orders = await Order.find(filter)
      .populate("userId", "name email")
      .populate("restaurantId", "name")
      .sort({ createdAt: -1 });
    res.json({ orders });
  })
);

router.get(
  "/support",
  asyncHandler(async (req, res) => {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const tickets = await SupportTicket.find(filter)
      .populate("userId", "name email phone")
      .populate("restaurantId", "name")
      .sort({ createdAt: -1 });
    res.json({ tickets });
  })
);

router.get(
  "/reviews",
  asyncHandler(async (req, res) => {
    const reviews = await Review.find({})
      .populate("userId", "name email")
      .populate("restaurantId", "name")
      .populate("menuItemId", "name image")
      .sort({ createdAt: -1 });
    res.json({ reviews });
  })
);

router.delete(
  "/reviews/:id",
  asyncHandler(async (req, res) => {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: "Review not found" });
    review.isVisible = false;
    await review.save();
    await logAction(req, {
      action: "review.hidden",
      entityType: "review",
      entityId: review._id,
      userId: review.userId,
      restaurantId: review.restaurantId,
      message: "Review hidden by super admin"
    });
    res.json({ message: "Review hidden" });
  })
);

module.exports = router;
