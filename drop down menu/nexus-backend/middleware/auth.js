const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendError } = require('../utils/apiResponse');

// Verify JWT from cookie or Authorization header
exports.protect = async (req, res, next) => {
  let token;

  if (req.cookies && req.cookies.jwt) {
    token = req.cookies.jwt;
  } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) return sendError(res, 401, 'You are not logged in. Please log in to access this.');

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return sendError(res, 401, 'User no longer exists.');
    if (user.changedPasswordAfter(decoded.iat))
      return sendError(res, 401, 'Password was recently changed. Please log in again.');
    req.user = user;
    next();
  } catch (err) {
    return sendError(res, 401, 'Invalid or expired token.');
  }
};

// Role-based access: restrictTo('admin') or restrictTo('admin','moderator')
exports.restrictTo = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role))
    return sendError(res, 403, 'You do not have permission to perform this action.');
  next();
};
