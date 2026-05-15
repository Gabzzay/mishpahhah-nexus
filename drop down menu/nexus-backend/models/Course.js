const mongoose = require('mongoose');
const slugify = require('slugify');

const courseSchema = new mongoose.Schema(
  {
    title:        { type: String, required: [true, 'Course title is required'], trim: true },
    slug:         { type: String, unique: true },
    description:  { type: String, required: true },
    fullDetails:  { type: String, default: '' },
    coverImage:   { type: String, default: '' },
    category:     {
      type: String,
      enum: ['coding','design','mathematics','stem','igcse-waec','business','animation','other'],
      required: true,
    },
    level:        { type: String, enum: ['beginner','intermediate','advanced'], default: 'beginner' },
    price:        { type: Number, required: true, min: 0 }, // 0 = free
    currency:     { type: String, default: 'USD' },
    duration:     { type: String, default: '' }, // e.g. "8 weeks"
    schedule:     { type: String, default: '' }, // e.g. "Mon/Wed 6PM WAT"
    delivery:     { type: String, enum: ['online','in-person','hybrid'], default: 'online' },
    location:     { type: String, default: '' },
    maxStudents:  { type: Number, default: 30 },
    enrolledCount:{ type: Number, default: 0 },
    instructor:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status:       { type: String, enum: ['draft','open','closed','completed'], default: 'draft' },
    featured:     { type: Boolean, default: false },
    tags:         [{ type: String }],
    startDate:    { type: Date },
    endDate:      { type: Date },
  },
  { timestamps: true }
);

courseSchema.pre('save', function (next) {
  if (this.isModified('title')) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }
  next();
});

courseSchema.virtual('isFull').get(function () {
  return this.enrolledCount >= this.maxStudents;
});

courseSchema.index({ slug: 1 });
courseSchema.index({ status: 1, category: 1 });

module.exports = mongoose.model('Course', courseSchema);
