const requireRoles = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Authentication required" });
  }

  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: "You do not have permission for this action" });
  }

  next();
};

module.exports = {
  requireRoles,
  isUser: requireRoles("user"),
  isRestaurantAdmin: requireRoles("restaurant_admin"),
  isSuperAdmin: requireRoles("super_admin"),
  isAdmin: requireRoles("restaurant_admin", "super_admin")
};
