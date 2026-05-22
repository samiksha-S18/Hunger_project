const ActionHistory = require("../models/ActionHistory");

const safeId = (value) => {
  if (!value) return undefined;
  return value._id || value;
};

const logAction = async (req, entry = {}) => {
  try {
    await ActionHistory.create({
      actorId: safeId(req.user),
      actorRole: req.user?.role,
      action: entry.action,
      entityType: entry.entityType,
      entityId: safeId(entry.entityId),
      userId: safeId(entry.userId),
      restaurantId: safeId(entry.restaurantId),
      message: entry.message || "",
      metadata: entry.metadata || {}
    });
  } catch (error) {
    console.warn("Action history save failed:", error.message);
  }
};

module.exports = { logAction };
