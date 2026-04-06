const role = (requiredRole) => {
  return (req, res, next) => {
    // Requires auth.middleware to be run first so req.user exists
    if (!req.user || req.user.role !== requiredRole) {
      return res.status(403).json({ success: false, message: 'Access denied: Requires ' + requiredRole + ' role' });
    }
    next();
  };
};

module.exports = role;
