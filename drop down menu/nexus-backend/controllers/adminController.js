const User = require('../models/User');
const Contact = require('../models/Contact');
const Post = require('../models/Post');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Newsletter = require('../models/Newsletter');
const { sendSuccess } = require('../utils/apiResponse');

// GET /api/admin/stats
exports.getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers, newUsersThisMonth,
      totalContacts, newContactsToday,
      totalPosts, publishedPosts,
      totalCourses, openCourses,
      totalEnrollments, activeEnrollments,
      totalSubscribers, activeSubscribers,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ createdAt: { $gte: new Date(new Date().setDate(1)) } }),
      Contact.countDocuments(),
      Contact.countDocuments({ createdAt: { $gte: new Date(new Date().setHours(0,0,0,0)) } }),
      Post.countDocuments(),
      Post.countDocuments({ status: 'published' }),
      Course.countDocuments(),
      Course.countDocuments({ status: 'open' }),
      Enrollment.countDocuments(),
      Enrollment.countDocuments({ status: 'active' }),
      Newsletter.countDocuments(),
      Newsletter.countDocuments({ isActive: true }),
    ]);

    // Recent activity
    const recentContacts = await Contact.find().sort({ createdAt: -1 }).limit(5);
    const recentUsers    = await User.find().sort({ createdAt: -1 }).limit(5).select('-password');
    const recentPosts    = await Post.find().sort({ createdAt: -1 }).limit(5).select('title status createdAt');

    // Enrollments by course (top 5)
    const topCourses = await Enrollment.aggregate([
      { $group: { _id: '$course', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'courses', localField: '_id', foreignField: '_id', as: 'course' } },
      { $unwind: '$course' },
      { $project: { 'course.title': 1, 'course.category': 1, count: 1 } },
    ]);

    sendSuccess(res, 200, 'Dashboard stats fetched.', {
      stats: {
        users:       { total: totalUsers,       new: newUsersThisMonth },
        contacts:    { total: totalContacts,     today: newContactsToday },
        posts:       { total: totalPosts,        published: publishedPosts },
        courses:     { total: totalCourses,      open: openCourses },
        enrollments: { total: totalEnrollments,  active: activeEnrollments },
        newsletter:  { total: totalSubscribers,  active: activeSubscribers },
      },
      recentContacts,
      recentUsers,
      recentPosts,
      topCourses,
    });
  } catch (err) { next(err); }
};

// GET /api/admin/users  [admin]
exports.getAllUsers = async (req, res, next) => {
  try {
    const { role, page = 1, limit = 20, search } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search) filter.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName:  { $regex: search, $options: 'i' } },
      { email:     { $regex: search, $options: 'i' } },
    ];

    const users = await User.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await User.countDocuments(filter);
    sendSuccess(res, 200, 'Users fetched.', { total, users });
  } catch (err) { next(err); }
};

// PATCH /api/admin/users/:id  [admin] — update role or active status
exports.updateUser = async (req, res, next) => {
  try {
    const allowed = ['role', 'isActive'];
    const updates = {};
    allowed.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true });
    sendSuccess(res, 200, 'User updated.', { user });
  } catch (err) { next(err); }
};

// DELETE /api/admin/users/:id  [admin]
exports.deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user.id.toString())
      return sendSuccess(res, 400, 'You cannot delete your own account from here.');
    await User.findByIdAndDelete(req.params.id);
    sendSuccess(res, 200, 'User deleted.');
  } catch (err) { next(err); }
};
