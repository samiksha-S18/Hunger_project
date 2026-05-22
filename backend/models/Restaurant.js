const mongoose = require("mongoose");

const restaurantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    cuisineTypes: [{ type: String, trim: true }],
    address: { type: String, required: true },
    lat: { type: Number, default: 28.6139 },
    lng: { type: Number, default: 77.209 },
    phone: { type: String, trim: true },
    email: { type: String, lowercase: true, trim: true },
    logo: { type: String },
    bannerImage: { type: String },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    isApproved: { type: Boolean, default: false },
    isOpen: { type: Boolean, default: true },
    rating: { type: Number, default: 4.2 },
    totalRatings: { type: Number, default: 0 },
    openingHours: {
      open: { type: String, default: "09:00" },
      close: { type: String, default: "23:00" }
    },
    categories: [{ type: String, trim: true }]
  },
  { timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" } }
);

module.exports = mongoose.model("Restaurant", restaurantSchema);
