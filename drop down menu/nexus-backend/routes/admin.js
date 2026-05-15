const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/auth');

router.use(protect, restrictTo('admin'));

router.get ('/stats',        ctrl.getDashboardStats);
router.get ('/users',        ctrl.getAllUsers);
router.patch('/users/:id',   ctrl.updateUser);
router.delete('/users/:id',  ctrl.deleteUser);

module.exports = router;
