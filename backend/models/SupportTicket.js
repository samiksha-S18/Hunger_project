const mongoose = require("mongoose");

const supportMessageSchema = new mongoose.Schema(
  {
    sender: {
      type: String,
      enum: ["user", "admin"],
      required: true
    },
    message: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: true }
);

const supportTicketSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant" },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    messages: [supportMessageSchema],
    adminReply: { type: String },
    repliedAt: { type: Date },
    status: {
      type: String,
      enum: ["open", "replied", "closed"],
      default: "open"
    }
  },
  { timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" } }
);

module.exports = mongoose.model("SupportTicket", supportTicketSchema);
