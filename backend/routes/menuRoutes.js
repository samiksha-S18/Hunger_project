const express = require("express");
const MenuItem = require("../models/MenuItem");
const Restaurant = require("../models/Restaurant");
const authMiddleware = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/roleMiddleware");
const upload = require("../middleware/uploadMiddleware");
const asyncHandler = require("../utils/asyncHandler");
const { canManageRestaurant, uploadedFileUrl } = require("../utils/restaurantAccess");

const router = express.Router();

router.get(
  "/:restaurantId",
  asyncHandler(async (req, res) => {
    const { veg, includeUnavailable } = req.query;
    const filter = { restaurantId: req.params.restaurantId };
    if (includeUnavailable !== "true") filter.isAvailable = true;
    if (veg === "true") filter.isVeg = true;
    const menuItems = await MenuItem.find(filter).sort({ category: 1, createdAt: -1 });
    res.json({ menuItems });
  })
);

router.post(
  "/",
  authMiddleware,
  isAdmin,
  upload.single("image"),
  asyncHandler(async (req, res) => {
    let { restaurantId } = req.body;

    if (!restaurantId && req.user.role === "restaurant_admin") {
      const restaurant = await Restaurant.findOne({ ownerId: req.user._id });
      restaurantId = restaurant?._id;
    }

    if (!restaurantId || !(await canManageRestaurant(req.user, restaurantId))) {
      return res.status(403).json({ message: "Cannot manage this restaurant" });
    }

    const allergens = Array.isArray(req.body.allergens)
      ? req.body.allergens
      : String(req.body.allergens || "")
          .split(",")
          .map((item) => item.trim().toLowerCase())
          .filter(Boolean);

    const menuItem = await MenuItem.create({
      restaurantId,
      name: req.body.name,
      description: req.body.description,
      price: Number(req.body.price),
      image: uploadedFileUrl(req, req.file) || req.body.image,
      category: req.body.category || "Recommended",
      isVeg: String(req.body.isVeg) !== "false",
      isAvailable: String(req.body.isAvailable) !== "false",
      allergens
    });

    res.status(201).json({ menuItem });
  })
);

router.put(
  "/:id",
  authMiddleware,
  isAdmin,
  upload.single("image"),
  asyncHandler(async (req, res) => {
    const menuItem = await MenuItem.findById(req.params.id);
    if (!menuItem) return res.status(404).json({ message: "Menu item not found" });

    if (!(await canManageRestaurant(req.user, menuItem.restaurantId))) {
      return res.status(403).json({ message: "Cannot manage this menu item" });
    }

    const updates = { ...req.body };
    if (updates.price !== undefined) updates.price = Number(updates.price);
    if (updates.isVeg !== undefined) updates.isVeg = String(updates.isVeg) !== "false";
    if (updates.isAvailable !== undefined) updates.isAvailable = String(updates.isAvailable) !== "false";
    if (updates.allergens && !Array.isArray(updates.allergens)) {
      updates.allergens = String(updates.allergens)
        .split(",")
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean);
    }
    if (req.file) updates.image = uploadedFileUrl(req, req.file);

    Object.assign(menuItem, updates);
    await menuItem.save();
    res.json({ menuItem });
  })
);

router.delete(
  "/:id",
  authMiddleware,
  isAdmin,
  asyncHandler(async (req, res) => {
    const menuItem = await MenuItem.findById(req.params.id);
    if (!menuItem) return res.status(404).json({ message: "Menu item not found" });

    if (!(await canManageRestaurant(req.user, menuItem.restaurantId))) {
      return res.status(403).json({ message: "Cannot manage this menu item" });
    }

    await menuItem.deleteOne();
    res.json({ message: "Menu item deleted" });
  })
);

module.exports = router;
