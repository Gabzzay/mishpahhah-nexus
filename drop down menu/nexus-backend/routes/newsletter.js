const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/newsletterController');
const { protect, restrictTo } = require('../middleware/auth');

router.post('/subscribe',        ctrl.subscribe);
router.get ('/unsubscribe',      ctrl.unsubscribe);
router.get ('/',                 protect, restrictTo('admin'), ctrl.getAllSubscribers);
router.post('/broadcast',        protect, restrictTo('admin'), ctrl.broadcast);

module.exports = router;
