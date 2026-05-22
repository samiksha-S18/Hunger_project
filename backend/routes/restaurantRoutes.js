const express = require("express");
const Restaurant = require("../models/Restaurant");
const MenuItem = require("../models/MenuItem");
const Review = require("../models/Review");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { search, cuisine, veg, rating } = req.query;
    const filter = { isApproved: true };

    if (search) {
      filter.$or = [
        { name: new RegExp(search, "i") },
        { cuisineTypes: new RegExp(search, "i") },
        { address: new RegExp(search, "i") }
      ];
    }

    if (cuisine && cuisine !== "All") {
      filter.cuisineTypes = new RegExp(cuisine, "i");
    }

    if (rating) {
      filter.rating = { $gte: Number(rating) };
    }

    let restaurants = await Restaurant.find(filter).sort({ rating: -1, createdAt: -1 });

    if (veg === "true") {
      const vegRestaurantIds = await MenuItem.distinct("restaurantId", {
        isVeg: true,
        isAvailable: true
      });
      const idSet = new Set(vegRestaurantIds.map(String));
      restaurants = restaurants.filter((restaurant) => idSet.has(String(restaurant._id)));
    }

    res.json({ restaurants });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const restaurant = await Restaurant.findById(req.params.id).populate("ownerId", "name email phone");
    if (!restaurant) return res.status(404).json({ message: "Restaurant not found" });
    res.json({ restaurant });
  })
);

router.get(
  "/:id/menu",
  asyncHandler(async (req, res) => {
    const { veg } = req.query;
    const filter = { restaurantId: req.params.id, isAvailable: true };
    if (veg === "true") filter.isVeg = true;
    const menuItems = await MenuItem.find(filter).sort({ category: 1, name: 1 });
    res.json({ menuItems });
  })
);

router.get(
  "/:id/reviews",
  asyncHandler(async (req, res) => {
    const reviews = await Review.find({ restaurantId: req.params.id, isVisible: true })
      .populate("userId", "name profilePic")
      .populate("restaurantId", "name")
      .sort({ createdAt: -1 });
    res.json({ reviews });
  })
);

module.exports = router;
