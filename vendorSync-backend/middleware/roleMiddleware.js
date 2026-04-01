module.exports = (...allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied ❌' });
    }

    next();
  };
};

module.exports = (role) => {
  return (req, res, next) => {
    // req.user was attached by authMiddleware
    if (req.user.role !== role) {
      return res.status(403).json({ 
        message: 'Access denied. Not authorized.' 
      });
    }
    next();
  };
};