function roleMiddleware(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(403).json({ success: false, message: 'Access forbidden. Role unassigned.' });
    }

    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden. Action requires one of the following roles: [${roles.join(', ')}]`
      });
    }

    next();
  };
}

module.exports = roleMiddleware;
