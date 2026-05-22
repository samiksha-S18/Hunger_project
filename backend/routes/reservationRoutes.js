const express = require("express");
const Reservation = require("../models/Reservation");
const authMiddleware = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/roleMiddleware");
const asyncHandler = require("../utils/asyncHandler");
const { canManageRestaurant } = require("../utils/restaurantAccess");
const { logAction } = require("../utils/actionHistory");

const router = express.Router();

const canAccessReservation = async (user, reservation) => {
  if (!reservation || !user) return false;
  const userId = reservation.userId?._id || reservation.userId;
  const restaurantId = reservation.restaurantId?._id || reservation.restaurantId;
  if (String(userId) === String(user._id)) return true;
  return canManageRestaurant(user, restaurantId);
};

router.post(
  "/",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const reservation = await Reservation.create({
      userId: req.user._id,
      restaurantId: req.body.restaurantId,
      date: req.body.date,
      time: req.body.time,
      numberOfGuests: Number(req.body.numberOfGuests),
      specialRequest: req.body.specialRequest
    });
    req.app.get("io")?.to(`restaurant:${reservation.restaurantId}`).emit("reservationCreated", {
      reservationId: reservation._id,
      status: reservation.status
    });
    await logAction(req, {
      action: "reservation.created",
      entityType: "reservation",
      entityId: reservation._id,
      userId: reservation.userId,
      restaurantId: reservation.restaurantId,
      message: "Reservation requested",
      metadata: {
        date: reservation.date,
        time: reservation.time,
        guests: reservation.numberOfGuests
      }
    });
    res.status(201).json({ reservation });
  })
);

router.get(
  "/my",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const reservations = await Reservation.find({ userId: req.user._id })
      .populate("restaurantId", "name logo address")
      .sort({ createdAt: -1 });
    res.json({ reservations });
  })
);

router.get(
  "/restaurant/:id",
  authMiddleware,
  isAdmin,
  asyncHandler(async (req, res) => {
    if (!(await canManageRestaurant(req.user, req.params.id))) {
      return res.status(403).json({ message: "Cannot view these reservations" });
    }
    const reservations = await Reservation.find({ restaurantId: req.params.id })
      .populate("userId", "name email phone")
      .sort({ createdAt: -1 });
    res.json({ reservations });
  })
);

router.put(
  "/:id/status",
  authMiddleware,
  isAdmin,
  asyncHandler(async (req, res) => {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) return res.status(404).json({ message: "Reservation not found" });
    if (!(await canManageRestaurant(req.user, reservation.restaurantId))) {
      return res.status(403).json({ message: "Cannot update this reservation" });
    }
    const previousStatus = reservation.status;
    reservation.status = req.body.status;
    await reservation.save();

    const payload = { reservationId: reservation._id, status: reservation.status };
    const io = req.app.get("io");
    io?.to(`user:${reservation.userId}`).emit("reservationStatusUpdated", payload);
    io?.to(`restaurant:${reservation.restaurantId}`).emit("reservationStatusUpdated", payload);

    await logAction(req, {
      action: "reservation.status_updated",
      entityType: "reservation",
      entityId: reservation._id,
      userId: reservation.userId,
      restaurantId: reservation.restaurantId,
      message: `Reservation status changed from ${previousStatus} to ${reservation.status}`,
      metadata: { previousStatus, status: reservation.status }
    });

    res.json({ reservation });
  })
);

router.get(
  "/:id/messages",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const reservation = await Reservation.findById(req.params.id)
      .populate("userId", "name email phone")
      .populate("restaurantId", "name logo");
    if (!reservation) return res.status(404).json({ message: "Reservation not found" });
    if (!(await canAccessReservation(req.user, reservation))) {
      return res.status(403).json({ message: "Cannot view this reservation chat" });
    }
    res.json({ reservation, messages: reservation.messages || [] });
  })
);

router.post(
  "/:id/messages",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) return res.status(404).json({ message: "Reservation not found" });
    if (!(await canAccessReservation(req.user, reservation))) {
      return res.status(403).json({ message: "Cannot reply to this reservation chat" });
    }

    const message = String(req.body.message || "").trim();
    if (!message) return res.status(400).json({ message: "Message is required" });

    const entry = {
      sender: req.user.role === "user" ? "user" : "admin",
      message,
      createdAt: new Date()
    };
    reservation.messages.push(entry);
    await reservation.save();

    const payload = {
      reservationId: reservation._id,
      message: entry
    };
    const io = req.app.get("io");
    io?.to(`user:${reservation.userId}`).emit("reservationMessage", payload);
    io?.to(`restaurant:${reservation.restaurantId}`).emit("reservationMessage", payload);

    await logAction(req, {
      action: "reservation.message_sent",
      entityType: "reservation",
      entityId: reservation._id,
      userId: reservation.userId,
      restaurantId: reservation.restaurantId,
      message: entry.message,
      metadata: { sender: entry.sender }
    });

    res.status(201).json({ message: entry, reservation });
  })
);

module.exports = router;
