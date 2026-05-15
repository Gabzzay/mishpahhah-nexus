const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register',         ctrl.register);
router.post('/login',            ctrl.login);
router.post('/logout',           ctrl.logout);
router.get ('/me',     protect,  ctrl.getMe);
router.patch('/update-profile',  protect, ctrl.updateProfile);
router.patch('/change-password', protect, ctrl.changePassword);

module.exports = router;
