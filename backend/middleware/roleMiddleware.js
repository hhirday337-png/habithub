const ApiError = require('../utils/ApiError');

// RBAC: authorize('admin') => sirf admin role allowed
const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new ApiError(403, 'Aapko is resource ka access nahi hai'));
  }
  return next();
};

module.exports = { authorize };
