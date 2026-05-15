const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');
const { sendEmail, enrollmentConfirmEmail } = require('../utils/email');
const { sendSuccess, sendError } = require('../utils/apiResponse');

/* ---- COURSES (public) ---- */

// GET /api/courses
exports.getCourses = async (req, res, next) => {
  try {
    const { category, level, delivery, featured, page = 1, limit = 12 } = req.query;
    const filter = { status: 'open' };
    if (category) filter.category = category;
    if (level)    filter.level    = level;
    if (delivery) filter.delivery = delivery;
    if (featured === 'true') filter.featured = true;

    const courses = await Course.find(filter)
      .populate('instructor', 'firstName lastName avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Course.countDocuments(filter);
    sendSuccess(res, 200, 'Courses fetched.', { total, page: Number(page), courses });
  } catch (err) { next(err); }
};

// GET /api/courses/:slug
exports.getCourse = async (req, res, next) => {
  try {
    const course = await Course.findOne({ slug: req.params.slug })
      .populate('instructor', 'firstName lastName avatar bio');
    if (!course) return sendError(res, 404, 'Course not found.');
    sendSuccess(res, 200, 'Course fetched.', { course });
  } catch (err) { next(err); }
};

/* ---- COURSES (admin) ---- */

// POST /api/courses  [admin]
exports.createCourse = async (req, res, next) => {
  try {
    const course = await Course.create(req.body);
    sendSuccess(res, 201, 'Course created.', { course });
  } catch (err) { next(err); }
};

// PATCH /api/courses/:id  [admin]
exports.updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!course) return sendError(res, 404, 'Course not found.');
    sendSuccess(res, 200, 'Course updated.', { course });
  } catch (err) { next(err); }
};

// DELETE /api/courses/:id  [admin]
exports.deleteCourse = async (req, res, next) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    sendSuccess(res, 200, 'Course deleted.');
  } catch (err) { next(err); }
};

// GET /api/courses/admin/all  [admin]
exports.getAllCoursesAdmin = async (req, res, next) => {
  try {
    const courses = await Course.find()
      .populate('instructor', 'firstName lastName')
      .sort({ createdAt: -1 });
    sendSuccess(res, 200, 'All courses fetched.', { courses });
  } catch (err) { next(err); }
};

/* ---- ENROLLMENTS ---- */

// POST /api/courses/:id/enroll  [logged in user]
exports.enrollInCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return sendError(res, 404, 'Course not found.');
    if (course.status !== 'open') return sendError(res, 400, 'This course is not currently open for enrollment.');
    if (course.enrolledCount >= course.maxStudents) return sendError(res, 400, 'This course is full.');

    // Check if already enrolled
    const existing = await Enrollment.findOne({ user: req.user.id, course: course._id });
    if (existing) return sendError(res, 400, 'You are already enrolled in this course.');

    const enrollment = await Enrollment.create({
      user: req.user.id,
      course: course._id,
      status: 'active',
    });

    // Increment enrolled count
    await Course.findByIdAndUpdate(course._id, { $inc: { enrolledCount: 1 } });

    // Add course to user's enrollments
    await User.findByIdAndUpdate(req.user.id, { $addToSet: { enrollments: course._id } });

    // Send confirmation email
    sendEmail({
      to: req.user.email,
      subject: `Enrollment Confirmed: ${course.title}`,
      html: enrollmentConfirmEmail(req.user.firstName, course),
    }).catch((e) => console.error('Enrollment email failed:', e.message));

    sendSuccess(res, 201, 'Successfully enrolled!', { enrollment });
  } catch (err) { next(err); }
};

// GET /api/courses/my-enrollments  [logged in user]
exports.getMyEnrollments = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ user: req.user.id, status: { $ne: 'cancelled' } })
      .populate('course', 'title slug category level duration coverImage')
      .sort({ createdAt: -1 });
    sendSuccess(res, 200, 'Enrollments fetched.', { enrollments });
  } catch (err) { next(err); }
};

// GET /api/courses/admin/enrollments  [admin]
exports.getAllEnrollments = async (req, res, next) => {
  try {
    const { courseId, status, page = 1, limit = 30 } = req.query;
    const filter = {};
    if (courseId) filter.course = courseId;
    if (status)   filter.status = status;

    const enrollments = await Enrollment.find(filter)
      .populate('user',   'firstName lastName email')
      .populate('course', 'title category')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Enrollment.countDocuments(filter);
    sendSuccess(res, 200, 'Enrollments fetched.', { total, enrollments });
  } catch (err) { next(err); }
};

// PATCH /api/courses/enrollments/:id  [admin] — update status/progress
exports.updateEnrollment = async (req, res, next) => {
  try {
    const enrollment = await Enrollment.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!enrollment) return sendError(res, 404, 'Enrollment not found.');
    sendSuccess(res, 200, 'Enrollment updated.', { enrollment });
  } catch (err) { next(err); }
};
