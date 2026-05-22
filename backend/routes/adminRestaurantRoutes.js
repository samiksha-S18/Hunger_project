const express = require("express");
const Order = require("../models/Order");
const Review = require("../models/Review");
const Restaurant = require("../models/Restaurant");
const MenuItem = require("../models/MenuItem");
const Reservation = require("../models/Reservation");
const SupportTicket = require("../models/SupportTicket");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");
const { isRestaurantAdmin } = require("../middleware/roleMiddleware");
const upload = require("../middleware/uploadMiddleware");
const asyncHandler = require("../utils/asyncHandler");
const { getOwnedRestaurant, uploadedFileUrl } = require("../utils/restaurantAccess");
const { logAction } = require("../utils/actionHistory");

const router = express.Router();
router.use(authMiddleware, isRestaurantAdmin);

const daysBack = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(0, 0, 0, 0);
  return date;
};

const periodStart = (period) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  if (period === "year") date.setFullYear(date.getFullYear() - 1);
  else if (period === "month") date.setMonth(date.getMonth() - 1);
  else date.setDate(date.getDate() - 6);
  return date;
};

const calculateProfitLoss = (orders, period) => {
  const start = periodStart(period);
  const periodOrders = orders.filter((order) => order.createdAt >= start);
  const revenue = periodOrders
    .filter((order) => order.orderStatus !== "cancelled")
    .reduce((sum, order) => sum + order.totalAmount, 0);
  const cancelledLoss = periodOrders
    .filter((order) => order.orderStatus === "cancelled")
    .reduce((sum, order) => sum + order.totalAmount, 0);
  const estimatedCosts = Math.round(revenue * 0.62);

  return {
    orders: periodOrders.length,
    revenue,
    cancelledLoss,
    profit: revenue - estimatedCosts - cancelledLoss
  };
};

router.get(
  "/dashboard",
  asyncHandler(async (req, res) => {
    const restaurant = await getOwnedRestaurant(req.user._id);
    if (!restaurant) return res.status(404).json({ message: "Restaurant profile not found" });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [allOrders, recentOrders, reviews, reviewsCount, menuCount] = await Promise.all([
      Order.find({ restaurantId: restaurant._id }).sort({ createdAt: 1 }),
      Order.find({ restaurantId: restaurant._id, createdAt: { $gte: daysBack(6) } }).sort({ createdAt: 1 }),
      Review.find({ restaurantId: restaurant._id, isVisible: true })
        .populate("userId", "name profilePic")
        .populate("menuItemId", "name image")
        .sort({ createdAt: -1 })
        .limit(5),
      Review.countDocuments({ restaurantId: restaurant._id, isVisible: true }),
      MenuItem.countDocuments({ restaurantId: restaurant._id })
    ]);

    const todayOrders = recentOrders.filter((order) => order.createdAt >= today);
    const statuses = allOrders.reduce((acc, order) => {
      acc[order.orderStatus] = (acc[order.orderStatus] || 0) + 1;
      return acc;
    }, {});
    const totalRevenue = allOrders
      .filter((order) => order.orderStatus !== "cancelled")
      .reduce((sum, order) => sum + order.totalAmount, 0);

    const chart = Array.from({ length: 7 }).map((_, index) => {
      const date = daysBack(6 - index);
      const key = date.toISOString().slice(0, 10);
      const dayOrders = recentOrders.filter((order) => order.createdAt.toISOString().slice(0, 10) === key);
      return {
        date: key.slice(5),
        orders: dayOrders.length,
        revenue: dayOrders.reduce((sum, order) => sum + order.totalAmount, 0)
      };
    });

    res.json({
      restaurant,
      stats: {
        totalOrders: allOrders.length,
        totalOrdersToday: todayOrders.length,
        acceptedOrders: statuses.accepted || 0,
        cancelledOrders: statuses.cancelled || 0,
        pendingOrders: statuses.placed || 0,
        totalRevenue,
        reviewsCount,
        menuCount
      },
      profitLoss: {
        week: calculateProfitLoss(allOrders, "week"),
        month: calculateProfitLoss(allOrders, "month"),
        year: calculateProfitLoss(allOrders, "year")
      },
      chart,
      reviews
    });
  })
);

router.get(
  "/orders",
  asyncHandler(async (req, res) => {
    const restaurant = await getOwnedRestaurant(req.user._id);
    const orders = await Order.find({ restaurantId: restaurant?._id })
      .populate("userId", "name email phone allergies")
      .sort({ createdAt: -1 });
    res.json({ orders, restaurant });
  })
);

router.get(
  "/reservations",
  asyncHandler(async (req, res) => {
    const restaurant = await getOwnedRestaurant(req.user._id);
    const reservations = await Reservation.find({ restaurantId: restaurant?._id })
      .populate("userId", "name email phone")
      .sort({ createdAt: -1 });
    res.json({ reservations, restaurant });
  })
);

router.get(
  "/reviews",
  asyncHandler(async (req, res) => {
    const restaurant = await getOwnedRestaurant(req.user._id);
    const reviews = await Review.find({ restaurantId: restaurant?._id })
      .populate("userId", "name profilePic")
      .populate("menuItemId", "name image")
      .sort({ createdAt: -1 });
    res.json({ reviews, restaurant });
  })
);

router.put(
  "/profile",
  upload.fields([
    { name: "logo", maxCount: 1 },
    { name: "bannerImage", maxCount: 1 }
  ]),
  asyncHandler(async (req, res) => {
    let restaurant = await getOwnedRestaurant(req.user._id);
    if (!restaurant) {
      restaurant = await Restaurant.create({
        name: req.body.name || `${req.user.name}'s Restaurant`,
        address: req.body.address || "Update address",
        ownerId: req.user._id,
        isApproved: false
      });
    }

    const updates = { ...req.body };
    if (updates.cuisineTypes && !Array.isArray(updates.cuisineTypes)) {
      updates.cuisineTypes = updates.cuisineTypes.split(",").map((item) => item.trim()).filter(Boolean);
    }
    if (updates.categories && !Array.isArray(updates.categories)) {
      updates.categories = updates.categories.split(",").map((item) => item.trim()).filter(Boolean);
    }
    if (updates.isOpen !== undefined) updates.isOpen = String(updates.isOpen) !== "false";
    if (req.files?.logo?.[0]) updates.logo = uploadedFileUrl(req, req.files.logo[0]);
    if (req.files?.bannerImage?.[0]) updates.bannerImage = uploadedFileUrl(req, req.files.bannerImage[0]);

    Object.assign(restaurant, updates);
    await restaurant.save();
    await logAction(req, {
      action: "restaurant.profile_updated",
      entityType: "restaurant",
      entityId: restaurant._id,
      restaurantId: restaurant._id,
      message: "Restaurant profile updated",
      metadata: { fields: Object.keys(updates) }
    });
    res.json({ restaurant });
  })
);

router.delete(
  "/account",
  asyncHandler(async (req, res) => {
    const restaurant = await getOwnedRestaurant(req.user._id);
    if (restaurant) {
      await Promise.all([
        MenuItem.deleteMany({ restaurantId: restaurant._id }),
        Order.deleteMany({ restaurantId: restaurant._id }),
        Review.deleteMany({ restaurantId: restaurant._id }),
        Reservation.deleteMany({ restaurantId: restaurant._id }),
        SupportTicket.deleteMany({ restaurantId: restaurant._id }),
        Restaurant.findByIdAndDelete(restaurant._id)
      ]);
      await logAction(req, {
        action: "restaurant.account_deleted",
        entityType: "restaurant",
        entityId: restaurant._id,
        restaurantId: restaurant._id,
        message: "Restaurant account deleted",
        metadata: { name: restaurant.name }
      });
    }
    await User.findByIdAndDelete(req.user._id);
    res.json({ message: "Restaurant account deleted" });
  })
);

module.exports = router;
