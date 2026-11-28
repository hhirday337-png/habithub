const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// Protected route: valid access token (Authorization: Bearer <token>) zaroori
const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    throw new ApiError(401, 'Login zaroori hai (token nahi mila)');
  }
  const token = header.split(' ')[1];
  const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET); // galat/expired => errorHandler 401

  const user = await User.findById(decoded.id);
  if (!user) throw new ApiError(401, 'User ab exist nahi karta');

  req.user = user;
  next();
});

module.exports = { protect };
