const User = require('../models/User');
const { sendEmail, welcomeEmail } = require('../utils/email');
const { sendSuccess, sendError } = require('../utils/apiResponse');

// Helper: sign token and send cookie
const sendTokenResponse = (user, statusCode, res, message) => {
  const token = user.signToken();
  const cookieOptions = {
    expires: new Date(Date.now() + process.env.JWT_COOKIE_EXPIRES_IN * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  };
  res.cookie('jwt', token, cookieOptions);
  user.password = undefined;
  sendSuccess(res, statusCode, message, { token, user });
};

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password } = req.body;
    if (!firstName || !lastName || !email || !password)
      return sendError(res, 400, 'Please provide first name, last name, email, and password.');

    const exists = await User.findOne({ email });
    if (exists) return sendError(res, 400, 'An account with this email already exists.');

    const user = await User.create({ firstName, lastName, email, password });

    // Send welcome email (non-blocking)
    sendEmail({ to: user.email, subject: 'Welcome to Mishpahhah Nexus!', html: welcomeEmail(user.firstName) })
      .catch((err) => console.error('Welcome email failed:', err.message));

    sendTokenResponse(user, 201, res, 'Account created successfully.');
  } catch (err) { next(err); }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return sendError(res, 400, 'Please provide email and password.');

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.correctPassword(password, user.password)))
      return sendError(res, 401, 'Incorrect email or password.');

    if (!user.isActive) return sendError(res, 403, 'Your account has been deactivated. Contact support.');

    sendTokenResponse(user, 200, res, 'Logged in successfully.');
  } catch (err) { next(err); }
};

// POST /api/auth/logout
exports.logout = (req, res) => {
  res.cookie('jwt', 'loggedout', { expires: new Date(Date.now() + 1000), httpOnly: true });
  sendSuccess(res, 200, 'Logged out successfully.');
};

// GET /api/auth/me
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate('enrollments');
    sendSuccess(res, 200, 'User profile fetched.', { user });
  } catch (err) { next(err); }
};

// PATCH /api/auth/update-profile
exports.updateProfile = async (req, res, next) => {
  try {
    const allowed = ['firstName', 'lastName', 'phone', 'location', 'bio', 'avatar'];
    const updates = {};
    allowed.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true });
    sendSuccess(res, 200, 'Profile updated.', { user });
  } catch (err) { next(err); }
};

// PATCH /api/auth/change-password
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) return sendError(res, 400, 'Please provide current and new password.');

    const user = await User.findById(req.user.id).select('+password');
    if (!(await user.correctPassword(currentPassword, user.password)))
      return sendError(res, 401, 'Current password is incorrect.');

    user.password = newPassword;
    await user.save();
    sendTokenResponse(user, 200, res, 'Password changed successfully.');
  } catch (err) { next(err); }
};
