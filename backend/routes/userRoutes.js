const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Order = require("../models/Order");
const SupportTicket = require("../models/SupportTicket");
const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const asyncHandler = require("../utils/asyncHandler");
const sanitizeUser = require("../utils/sanitizeUser");
const { uploadedFileUrl } = require("../utils/restaurantAccess");
const { logAction } = require("../utils/actionHistory");

const router = express.Router();
router.use(authMiddleware);

router.get("/profile", (req, res) => res.json({ user: sanitizeUser(req.user) }));

router.put(
  "/profile",
  upload.single("profilePic"),
  asyncHandler(async (req, res) => {
    const allowed = ["name", "vegMode", "notifications", "phone"];
    const updates = {};
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    });

    if (req.file) updates.profilePic = uploadedFileUrl(req, req.file);

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select("-password");
    await logAction(req, {
      action: "user.profile_updated",
      entityType: "user",
      entityId: req.user._id,
      userId: req.user._id,
      message: "User profile updated",
      metadata: { fields: Object.keys(updates) }
    });
    res.json({ user });
  })
);

router.post(
  "/address",
  asyncHandler(async (req, res) => {
    const { label, fullAddress, lat, lng } = req.body;
    if (!fullAddress) return res.status(400).json({ message: "Address is required" });

    const user = await User.findById(req.user._id);
    user.addresses.push({ label, fullAddress, lat, lng });
    await user.save();
    await logAction(req, {
      action: "user.address_added",
      entityType: "user",
      entityId: req.user._id,
      userId: req.user._id,
      message: "Address added",
      metadata: { label, fullAddress }
    });
    res.status(201).json({ addresses: user.addresses, user: sanitizeUser(user) });
  })
);

router.put(
  "/address/:id",
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);
    const address = user.addresses.id(req.params.id);
    if (!address) return res.status(404).json({ message: "Address not found" });

    Object.assign(address, req.body);
    await user.save();
    await logAction(req, {
      action: "user.address_updated",
      entityType: "user",
      entityId: req.user._id,
      userId: req.user._id,
      message: "Address updated",
      metadata: { addressId: req.params.id }
    });
    res.json({ addresses: user.addresses, user: sanitizeUser(user) });
  })
);

router.delete(
  "/address/:id",
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);
    user.addresses.pull(req.params.id);
    await user.save();
    await logAction(req, {
      action: "user.address_deleted",
      entityType: "user",
      entityId: req.user._id,
      userId: req.user._id,
      message: "Address deleted",
      metadata: { addressId: req.params.id }
    });
    res.json({ addresses: user.addresses, user: sanitizeUser(user) });
  })
);

router.put(
  "/allergies",
  asyncHandler(async (req, res) => {
    const allergies = Array.isArray(req.body.allergies)
      ? req.body.allergies.map((item) => String(item).trim().toLowerCase()).filter(Boolean)
      : [];

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { allergies, allergyEnabled: Boolean(req.body.allergyEnabled) },
      { new: true }
    ).select("-password");

    await logAction(req, {
      action: "user.allergies_updated",
      entityType: "user",
      entityId: req.user._id,
      userId: req.user._id,
      message: "Allergy settings updated",
      metadata: { allergies, allergyEnabled: Boolean(req.body.allergyEnabled) }
    });

    res.json({ user });
  })
);

router.delete(
  "/account",
  asyncHandler(async (req, res) => {
    const { password } = req.body;
    const user = await User.findById(req.user._id);

    if (user.password && password) {
      const ok = await bcrypt.compare(password, user.password);
      if (!ok) return res.status(401).json({ message: "Password does not match" });
    }

    await Promise.all([
      Order.deleteMany({ userId: user._id }),
      SupportTicket.deleteMany({ userId: user._id }),
      User.deleteOne({ _id: user._id })
    ]);

    await logAction(req, {
      action: "user.account_deleted",
      entityType: "user",
      entityId: user._id,
      userId: user._id,
      message: "User account deleted",
      metadata: { email: user.email }
    });

    res.json({ message: "Account deleted" });
  })
);

module.exports = router;
