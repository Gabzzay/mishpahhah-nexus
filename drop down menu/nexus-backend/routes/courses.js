const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/courseController');
const { protect, restrictTo } = require('../middleware/auth');

// Public
router.get('/',              ctrl.getCourses);
router.get('/slug/:slug',    ctrl.getCourse);

// Logged-in users
router.get ('/my-enrollments',      protect, ctrl.getMyEnrollments);
router.post('/:id/enroll',          protect, ctrl.enrollInCourse);

// Admin
router.get ('/admin/all',           protect, restrictTo('admin'), ctrl.getAllCoursesAdmin);
router.get ('/admin/enrollments',   protect, restrictTo('admin'), ctrl.getAllEnrollments);
router.post('/',                    protect, restrictTo('admin'), ctrl.createCourse);
router.patch('/:id',                protect, restrictTo('admin'), ctrl.updateCourse);
router.delete('/:id',               protect, restrictTo('admin'), ctrl.deleteCourse);
router.patch('/enrollments/:id',    protect, restrictTo('admin'), ctrl.updateEnrollment);

module.exports = router;
