const mongoose = require("mongoose");

const menuItemSchema = new mongoose.Schema(
  {
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant", required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    image: { type: String },
    category: { type: String, default: "Recommended" },
    isVeg: { type: Boolean, default: true },
    isAvailable: { type: Boolean, default: true },
    allergens: [{ type: String, lowercase: true, trim: true }]
  },
  { timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" } }
);

module.exports = mongoose.model("MenuItem", menuItemSchema);
