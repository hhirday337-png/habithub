const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { signAccessToken, signRefreshToken, hashToken } = require('../utils/tokens');

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

// Naye access + refresh token banata hai aur refresh token ka hash DB me save karta hai
const issueTokens = async (user) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();
  return { accessToken, refreshToken };
};

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    throw new ApiError(400, 'Name, email aur password teeno zaroori hain');
  }
  if (await User.findOne({ email: String(email).toLowerCase() })) {
    throw new ApiError(409, 'Is email se account pehle se bana hua hai');
  }

  // role yahan se kabhi set nahi hota - public signup hamesha 'user' hi banata hai
  const user = await User.create({ name, email, password });
  const tokens = await issueTokens(user);
  res.status(201).json({ success: true, user: publicUser(user), ...tokens });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, 'Email aur password zaroori hain');

  const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'Email ya password galat hai');
  }

  const tokens = await issueTokens(user);
  res.json({ success: true, user: publicUser(user), ...tokens });
});

// POST /api/auth/refresh  { refreshToken }  -> naya access + naya refresh token (rotation)
const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw new ApiError(400, 'refreshToken zaroori hai');

  const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  const user = await User.findById(decoded.id).select('+refreshTokenHash');
  if (!user || !user.refreshTokenHash || user.refreshTokenHash !== hashToken(refreshToken)) {
    throw new ApiError(401, 'Refresh token invalid hai, dobara login karein');
  }

  const tokens = await issueTokens(user);
  res.json({ success: true, user: publicUser(user), ...tokens });
});

// POST /api/auth/logout  { refreshToken } -> server side se refresh token hata deta hai
const logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (refreshToken) {
    try {
      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
      await User.findByIdAndUpdate(decoded.id, { refreshTokenHash: null });
    } catch (e) {
      // token already expire/invalid hai - logout phir bhi successful maana jayega
    }
  }
  res.json({ success: true, message: 'Logout ho gaye' });
});

// GET /api/auth/me  (protected)
const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: publicUser(req.user) });
});

module.exports = { register, login, refresh, logout, me };
