const express = require("express");
const mongoose = require("mongoose");
const Review = require("../models/Review");
const Restaurant = require("../models/Restaurant");
const authMiddleware = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/roleMiddleware");
const upload = require("../middleware/uploadMiddleware");
const asyncHandler = require("../utils/asyncHandler");
const { uploadedFileUrls, canManageRestaurant } = require("../utils/restaurantAccess");
const { logAction } = require("../utils/actionHistory");

const router = express.Router();

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { restaurant, search } = req.query;
    const filter = { isVisible: true };
    if (restaurant) filter.restaurantId = restaurant;

    let reviews = await Review.find(filter)
      .populate("userId", "name profilePic")
      .populate("restaurantId", "name cuisineTypes")
      .populate("menuItemId", "name image")
      .sort({ createdAt: -1 });

    if (search) {
      const q = search.toLowerCase();
      reviews = reviews.filter(
        (review) =>
          review.reviewText?.toLowerCase().includes(q) ||
          review.restaurantId?.name?.toLowerCase().includes(q)
      );
    }

    res.json({ reviews });
  })
);

router.post(
  "/",
  authMiddleware,
  upload.array("images", 4),
  asyncHandler(async (req, res) => {
    const menuItemId = mongoose.Types.ObjectId.isValid(req.body.menuItemId)
      ? req.body.menuItemId
      : undefined;
    const review = await Review.create({
      userId: req.user._id,
      restaurantId: req.body.restaurantId,
      orderId: req.body.orderId || undefined,
      menuItemId,
      foodItemName: req.body.foodItemName,
      foodRating: Number(req.body.foodRating),
      serviceRating: Number(req.body.serviceRating),
      reviewText: req.body.reviewText,
      images: uploadedFileUrls(req, req.files)
    });

    const stats = await Review.aggregate([
      { $match: { restaurantId: review.restaurantId, isVisible: true } },
      { $group: { _id: "$restaurantId", avg: { $avg: "$foodRating" }, count: { $sum: 1 } } }
    ]);

    if (stats[0]) {
      await Restaurant.findByIdAndUpdate(review.restaurantId, {
        rating: Number(stats[0].avg.toFixed(1)),
        totalRatings: stats[0].count
      });
    }

    await logAction(req, {
      action: "review.created",
      entityType: "review",
      entityId: review._id,
      userId: review.userId,
      restaurantId: review.restaurantId,
      message: "Review submitted",
      metadata: {
        foodRating: review.foodRating,
        serviceRating: review.serviceRating,
        imageCount: review.images.length,
        foodItemName: review.foodItemName
      }
    });

    res.status(201).json({ review });
  })
);

router.get(
  "/restaurant/:id",
  asyncHandler(async (req, res) => {
    const reviews = await Review.find({ restaurantId: req.params.id, isVisible: true })
      .populate("userId", "name profilePic")
      .populate("restaurantId", "name")
      .populate("menuItemId", "name image")
      .sort({ createdAt: -1 });
    res.json({ reviews });
  })
);

router.delete(
  "/:id",
  authMiddleware,
  isAdmin,
  asyncHandler(async (req, res) => {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: "Review not found" });

    if (!(await canManageRestaurant(req.user, review.restaurantId))) {
      return res.status(403).json({ message: "Cannot remove this review" });
    }

    review.isVisible = false;
    await review.save();
    await logAction(req, {
      action: "review.hidden",
      entityType: "review",
      entityId: review._id,
      userId: review.userId,
      restaurantId: review.restaurantId,
      message: "Review hidden by admin"
    });
    res.json({ message: "Review removed" });
  })
);

module.exports = router;
