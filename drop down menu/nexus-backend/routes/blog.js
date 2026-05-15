const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/blogController');
const { protect, restrictTo } = require('../middleware/auth');

// Public
router.get('/',        ctrl.getPosts);
router.get('/slug/:slug', ctrl.getPost);

// Admin only
router.get ('/admin/all', protect, restrictTo('admin','moderator'), ctrl.getAllPostsAdmin);
router.post('/',          protect, restrictTo('admin','moderator'), ctrl.createPost);
router.patch('/:id',      protect, restrictTo('admin','moderator'), ctrl.updatePost);
router.delete('/:id',     protect, restrictTo('admin'),             ctrl.deletePost);

module.exports = router;
