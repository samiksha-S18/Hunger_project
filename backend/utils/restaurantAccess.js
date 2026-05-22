const Restaurant = require("../models/Restaurant");

const getOwnedRestaurant = async (userId) => Restaurant.findOne({ ownerId: userId });

const canManageRestaurant = async (user, restaurantId) => {
  if (!user) return false;
  if (user.role === "super_admin") return true;
  if (user.role !== "restaurant_admin") return false;
  const restaurant = await Restaurant.findOne({ _id: restaurantId, ownerId: user._id });
  return Boolean(restaurant);
};

const uploadedFileUrl = (req, file) => {
  if (!file) return undefined;
  return `${req.protocol}://${req.get("host")}/uploads/${file.filename}`;
};

const uploadedFileUrls = (req, files = []) => files.map((file) => uploadedFileUrl(req, file));

module.exports = {
  getOwnedRestaurant,
  canManageRestaurant,
  uploadedFileUrl,
  uploadedFileUrls
};
