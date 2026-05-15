const Post = require('../models/Post');
const { sendSuccess, sendError } = require('../utils/apiResponse');

// GET /api/blog  — public, published posts only
exports.getPosts = async (req, res, next) => {
  try {
    const { category, featured, page = 1, limit = 9, search } = req.query;
    const filter = { status: 'published' };
    if (category) filter.category = category;
    if (featured === 'true') filter.featured = true;
    if (search) filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { excerpt: { $regex: search, $options: 'i' } },
    ];

    const posts = await Post.find(filter)
      .populate('author', 'firstName lastName avatar')
      .sort({ publishedAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .select('-content'); // don't send full content in list

    const total = await Post.countDocuments(filter);
    sendSuccess(res, 200, 'Posts fetched.', { total, page: Number(page), posts });
  } catch (err) { next(err); }
};

// GET /api/blog/:slug  — single post (increments view count)
exports.getPost = async (req, res, next) => {
  try {
    const post = await Post.findOneAndUpdate(
      { slug: req.params.slug, status: 'published' },
      { $inc: { views: 1 } },
      { new: true }
    ).populate('author', 'firstName lastName avatar bio');
    if (!post) return sendError(res, 404, 'Post not found.');
    sendSuccess(res, 200, 'Post fetched.', { post });
  } catch (err) { next(err); }
};

// POST /api/blog  [admin/moderator]
exports.createPost = async (req, res, next) => {
  try {
    const post = await Post.create({ ...req.body, author: req.user.id });
    sendSuccess(res, 201, 'Post created.', { post });
  } catch (err) { next(err); }
};

// PATCH /api/blog/:id  [admin/moderator]
exports.updatePost = async (req, res, next) => {
  try {
    const post = await Post.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!post) return sendError(res, 404, 'Post not found.');
    sendSuccess(res, 200, 'Post updated.', { post });
  } catch (err) { next(err); }
};

// DELETE /api/blog/:id  [admin]
exports.deletePost = async (req, res, next) => {
  try {
    await Post.findByIdAndDelete(req.params.id);
    sendSuccess(res, 200, 'Post deleted.');
  } catch (err) { next(err); }
};

// GET /api/blog/admin/all  [admin] — all posts including drafts
exports.getAllPostsAdmin = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = status ? { status } : {};
    const posts = await Post.find(filter)
      .populate('author', 'firstName lastName')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .select('-content');
    const total = await Post.countDocuments(filter);
    sendSuccess(res, 200, 'All posts fetched.', { total, posts });
  } catch (err) { next(err); }
};
