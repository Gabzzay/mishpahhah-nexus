const mongoose = require('mongoose');
const slugify = require('slugify');

const postSchema = new mongoose.Schema(
  {
    title:       { type: String, required: [true, 'Post title is required'], trim: true },
    slug:        { type: String, unique: true },
    excerpt:     { type: String, required: [true, 'Excerpt is required'], maxlength: 300 },
    content:     { type: String, required: [true, 'Content is required'] },
    coverImage:  { type: String, default: '' },
    category:    { type: String, enum: ['innovation','design','tech','education','business','general'], default: 'general' },
    tags:        [{ type: String }],
    author:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status:      { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' },
    featured:    { type: Boolean, default: false },
    views:       { type: Number, default: 0 },
    readTime:    { type: Number, default: 5 }, // minutes
    publishedAt: { type: Date },
  },
  { timestamps: true }
);

// Auto-generate slug from title
postSchema.pre('save', function (next) {
  if (this.isModified('title')) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }
  if (this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

// Auto-calculate read time based on content word count (~200 wpm)
postSchema.pre('save', function (next) {
  if (this.isModified('content')) {
    const words = this.content.split(/\s+/).length;
    this.readTime = Math.max(1, Math.ceil(words / 200));
  }
  next();
});

// Indexes for fast queries
postSchema.index({ slug: 1 });
postSchema.index({ status: 1, publishedAt: -1 });
postSchema.index({ category: 1 });

module.exports = mongoose.model('Post', postSchema);
