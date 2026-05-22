const express = require("express");
const ActionHistory = require("../models/ActionHistory");
const authMiddleware = require("../middleware/authMiddleware");
const asyncHandler = require("../utils/asyncHandler");
const { getOwnedRestaurant } = require("../utils/restaurantAccess");

const router = express.Router();
router.use(authMiddleware);

router.get(
  "/my",
  asyncHandler(async (req, res) => {
    const filter = {};

    if (req.user.role === "user") {
      filter.$or = [{ actorId: req.user._id }, { userId: req.user._id }];
    } else if (req.user.role === "restaurant_admin") {
      const restaurant = await getOwnedRestaurant(req.user._id);
      filter.$or = [{ actorId: req.user._id }];
      if (restaurant?._id) filter.$or.push({ restaurantId: restaurant._id });
    }

    const history = await ActionHistory.find(filter)
      .populate("actorId", "name role")
      .populate("userId", "name email")
      .populate("restaurantId", "name")
      .sort({ createdAt: -1 })
      .limit(200);

    res.json({ history });
  })
);

module.exports = router;
