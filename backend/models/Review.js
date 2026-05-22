const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant", required: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order" },
    menuItemId: { type: mongoose.Schema.Types.ObjectId, ref: "MenuItem" },
    foodItemName: { type: String, trim: true },
    foodRating: { type: Number, min: 1, max: 5, required: true },
    serviceRating: { type: Number, min: 1, max: 5, required: true },
    reviewText: { type: String, default: "" },
    images: [{ type: String }],
    isVisible: { type: Boolean, default: true }
  },
  { timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" } }
);

module.exports = mongoose.model("Review", reviewSchema);
