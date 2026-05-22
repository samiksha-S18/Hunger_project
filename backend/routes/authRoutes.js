const express = require("express");
const bcrypt = require("bcryptjs");
const { OAuth2Client } = require("google-auth-library");
const User = require("../models/User");
const Restaurant = require("../models/Restaurant");
const authMiddleware = require("../middleware/authMiddleware");
const asyncHandler = require("../utils/asyncHandler");
const generateToken = require("../utils/generateToken");
const sanitizeUser = require("../utils/sanitizeUser");

const router = express.Router();

const sendAuth = (res, user) =>
  res.json({ token: generateToken(user), user: sanitizeUser(user) });

const toList = (value, fallback = []) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  const items = String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  return items.length ? items : fallback;
};

router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const {
      name,
      email,
      phone,
      password,
      role = "user",
      restaurantName,
      restaurantAddress,
      cuisineTypes
    } = req.body;

    if (!name || !password || (!email && !phone)) {
      return res.status(400).json({ message: "Name, password, and email or phone are required" });
    }

    if (role === "super_admin") {
      return res.status(403).json({ message: "Super admin registration is disabled" });
    }

    const safeRole = role === "restaurant_admin" ? "restaurant_admin" : "user";
    if (safeRole === "restaurant_admin" && (!restaurantName?.trim() || !restaurantAddress?.trim())) {
      return res.status(400).json({ message: "Restaurant name and address are required" });
    }

    const existing = await User.findOne({
      $or: [{ email: email?.toLowerCase() }, { phone }].filter((entry) => Object.values(entry)[0])
    });

    if (existing) {
      return res.status(409).json({ message: "Account already exists" });
    }

    const user = await User.create({
      name,
      email: email?.toLowerCase(),
      phone,
      password: await bcrypt.hash(password, 10),
      role: safeRole,
      addresses: [],
      notifications: true
    });

    if (safeRole === "restaurant_admin") {
      const cuisines = toList(cuisineTypes, ["Fast Food"]);
      await Restaurant.create({
        name: restaurantName.trim(),
        description: "Freshly registered restaurant on Hunger.",
        cuisineTypes: cuisines,
        address: restaurantAddress.trim(),
        ownerId: user._id,
        phone,
        email,
        isApproved: true,
        isOpen: true,
        categories: ["Recommended", ...cuisines]
      });
    }

    sendAuth(res.status(201), user);
  })
);

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, phone, password, otp, role } = req.body;
    let user;

    if (phone) {
      if (otp !== "123456") {
        return res.status(401).json({ message: "Invalid OTP" });
      }

      user = await User.findOne({ phone });
      if (!user) {
        return res.status(401).json({ message: "No registered account found for this phone" });
      }
    } else {
      user = await User.findOne({ email: email?.toLowerCase() });
      if (!user || !user.password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const matches = await bcrypt.compare(password || "", user.password);
      if (!matches) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
    }

    if (role && user.role !== role) {
      return res.status(403).json({ message: `This account is registered as ${user.role}` });
    }

    sendAuth(res, user);
  })
);

router.post(
  "/google",
  asyncHandler(async (req, res) => {
    const { credential, role = "user" } = req.body;
    const clientId = process.env.GOOGLE_CLIENT_ID;

    if (!credential || !clientId || clientId === "your_google_oauth_client_id") {
      return res.status(400).json({ message: "Google OAuth is not configured yet" });
    }

    const client = new OAuth2Client(clientId);
    const ticket = await client.verifyIdToken({ idToken: credential, audience: clientId });
    const payload = ticket.getPayload();

    let user = await User.findOne({
      $or: [{ googleId: payload.sub }, { email: payload.email?.toLowerCase() }]
    });

    if (!user) {
      const safeRole = role === "restaurant_admin" ? "restaurant_admin" : "user";
      user = await User.create({
        name: payload.name,
        email: payload.email?.toLowerCase(),
        googleId: payload.sub,
        profilePic: payload.picture,
        role: safeRole
      });
      if (safeRole === "restaurant_admin") {
        await Restaurant.create({
          name: `${payload.name}'s Restaurant`,
          description: "Freshly registered restaurant on Hunger.",
          cuisineTypes: ["Fast Food"],
          address: "Update restaurant address",
          ownerId: user._id,
          email: payload.email?.toLowerCase(),
          isApproved: true,
          isOpen: true,
          categories: ["Recommended", "Fast Food"]
        });
      }
    } else if (!user.googleId) {
      user.googleId = payload.sub;
      user.profilePic = user.profilePic || payload.picture;
      await user.save();
    }

    sendAuth(res, user);
  })
);

router.post("/logout", (req, res) => res.json({ message: "Logged out" }));

router.get(
  "/me",
  authMiddleware,
  asyncHandler(async (req, res) => res.json({ user: sanitizeUser(req.user) }))
);

module.exports = router;
