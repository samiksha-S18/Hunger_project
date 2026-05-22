const express = require("express");
const SupportTicket = require("../models/SupportTicket");
const Restaurant = require("../models/Restaurant");
const authMiddleware = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/roleMiddleware");
const asyncHandler = require("../utils/asyncHandler");
const { canManageRestaurant, getOwnedRestaurant } = require("../utils/restaurantAccess");
const { logAction } = require("../utils/actionHistory");

const router = express.Router();

const canAccessTicket = async (user, ticket) => {
  if (!ticket || !user) return false;
  const userId = ticket.userId?._id || ticket.userId;
  const restaurantId = ticket.restaurantId?._id || ticket.restaurantId;
  if (String(userId) === String(user._id)) return true;
  if (user.role === "super_admin") return true;
  return restaurantId ? canManageRestaurant(user, restaurantId) : false;
};

router.post(
  "/",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const message = String(req.body.message || "").trim();
    if (!message || !req.body.subject) {
      return res.status(400).json({ message: "Subject and message are required" });
    }
    const ticket = await SupportTicket.create({
      userId: req.user._id,
      restaurantId: req.body.restaurantId || undefined,
      subject: req.body.subject,
      message,
      messages: [{ sender: "user", message, createdAt: new Date() }]
    });
    const payload = { ticketId: ticket._id, subject: ticket.subject };
    const io = req.app.get("io");
    if (ticket.restaurantId) io?.to(`restaurant:${ticket.restaurantId}`).emit("supportTicketCreated", payload);
    io?.emit("supportTicketCreated", payload);
    await logAction(req, {
      action: "support.ticket_created",
      entityType: "support_ticket",
      entityId: ticket._id,
      userId: ticket.userId,
      restaurantId: ticket.restaurantId,
      message: ticket.subject,
      metadata: { initialMessage: message }
    });
    res.status(201).json({ ticket });
  })
);

router.get(
  "/my",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const tickets = await SupportTicket.find({ userId: req.user._id })
      .populate("restaurantId", "name")
      .sort({ createdAt: -1 });
    res.json({ tickets });
  })
);

router.get(
  "/all",
  authMiddleware,
  isAdmin,
  asyncHandler(async (req, res) => {
    const filter = {};
    if (req.user.role === "restaurant_admin") {
      const restaurant = await getOwnedRestaurant(req.user._id);
      filter.restaurantId = restaurant?._id;
    }

    const tickets = await SupportTicket.find(filter)
      .populate("userId", "name email phone")
      .populate("restaurantId", "name")
      .sort({ createdAt: -1 });
    res.json({ tickets });
  })
);

router.put(
  "/:id/reply",
  authMiddleware,
  isAdmin,
  asyncHandler(async (req, res) => {
    const ticket = await SupportTicket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });

    if (ticket.restaurantId && !(await canManageRestaurant(req.user, ticket.restaurantId))) {
      return res.status(403).json({ message: "Cannot reply to this ticket" });
    }

    const reply = String(req.body.adminReply || req.body.reply || "").trim();
    if (!reply) return res.status(400).json({ message: "Reply is required" });

    ticket.adminReply = reply;
    ticket.repliedAt = new Date();
    ticket.status = req.body.status || "replied";
    ticket.messages.push({ sender: "admin", message: reply, createdAt: new Date() });
    await ticket.save();

    const payload = { ticketId: ticket._id, message: ticket.messages[ticket.messages.length - 1] };
    const io = req.app.get("io");
    io?.to(`user:${ticket.userId}`).emit("supportMessage", payload);
    if (ticket.restaurantId) io?.to(`restaurant:${ticket.restaurantId}`).emit("supportMessage", payload);

    await logAction(req, {
      action: "support.admin_replied",
      entityType: "support_ticket",
      entityId: ticket._id,
      userId: ticket.userId,
      restaurantId: ticket.restaurantId,
      message: reply,
      metadata: { status: ticket.status }
    });

    res.json({ ticket });
  })
);

router.get(
  "/:id/messages",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const ticket = await SupportTicket.findById(req.params.id)
      .populate("userId", "name email phone")
      .populate("restaurantId", "name");
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    if (!(await canAccessTicket(req.user, ticket))) {
      return res.status(403).json({ message: "Cannot view this support chat" });
    }
    res.json({ ticket, messages: ticket.messages || [] });
  })
);

router.post(
  "/:id/messages",
  authMiddleware,
  asyncHandler(async (req, res) => {
    const ticket = await SupportTicket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    if (!(await canAccessTicket(req.user, ticket))) {
      return res.status(403).json({ message: "Cannot reply to this support chat" });
    }

    const message = String(req.body.message || "").trim();
    if (!message) return res.status(400).json({ message: "Message is required" });

    const entry = {
      sender: req.user.role === "user" ? "user" : "admin",
      message,
      createdAt: new Date()
    };
    ticket.messages.push(entry);
    ticket.status = entry.sender === "admin" ? "replied" : "open";
    if (entry.sender === "admin") {
      ticket.adminReply = message;
      ticket.repliedAt = new Date();
    }
    await ticket.save();

    const payload = { ticketId: ticket._id, message: entry };
    const io = req.app.get("io");
    io?.to(`user:${ticket.userId}`).emit("supportMessage", payload);
    if (ticket.restaurantId) io?.to(`restaurant:${ticket.restaurantId}`).emit("supportMessage", payload);

    await logAction(req, {
      action: "support.message_sent",
      entityType: "support_ticket",
      entityId: ticket._id,
      userId: ticket.userId,
      restaurantId: ticket.restaurantId,
      message: entry.message,
      metadata: { sender: entry.sender, status: ticket.status }
    });

    res.status(201).json({ message: entry, ticket });
  })
);

module.exports = router;
