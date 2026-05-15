const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/contactController');
const { protect, restrictTo } = require('../middleware/auth');

router.post('/',            ctrl.submitContact);
router.get ('/',            protect, restrictTo('admin'), ctrl.getAllContacts);
router.get ('/:id',         protect, restrictTo('admin'), ctrl.getContact);
router.patch('/:id',        protect, restrictTo('admin'), ctrl.updateContact);
router.delete('/:id',       protect, restrictTo('admin'), ctrl.deleteContact);

module.exports = router;
