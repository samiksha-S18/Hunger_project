const mongoose = require("mongoose");

const addressSchema = new mongoose.Schema(
  {
    label: { type: String, default: "Home" },
    fullAddress: { type: String, required: true },
    lat: { type: Number, default: 28.6139 },
    lng: { type: Number, default: 77.209 }
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true, sparse: true },
    phone: { type: String, trim: true, sparse: true },
    password: { type: String },
    googleId: { type: String, sparse: true },
    profilePic: { type: String },
    role: {
      type: String,
      enum: ["user", "restaurant_admin", "super_admin"],
      default: "user"
    },
    addresses: [addressSchema],
    allergies: [{ type: String, trim: true, lowercase: true }],
    allergyEnabled: { type: Boolean, default: false },
    notifications: { type: Boolean, default: true },
    vegMode: { type: Boolean, default: false }
  },
  { timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" } }
);

module.exports = mongoose.model("User", userSchema);
