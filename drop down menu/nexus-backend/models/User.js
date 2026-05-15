const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema(
  {
    firstName:  { type: String, required: [true, 'First name is required'], trim: true },
    lastName:   { type: String, required: [true, 'Last name is required'],  trim: true },
    email:      { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true },
    password:   { type: String, required: [true, 'Password is required'], minlength: 8, select: false },
    role:       { type: String, enum: ['student', 'moderator', 'admin'], default: 'student' },
    avatar:     { type: String, default: '' },
    phone:      { type: String, default: '' },
    location:   { type: String, default: '' },
    bio:        { type: String, default: '' },
    isActive:   { type: Boolean, default: true },
    enrollments:[{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
    passwordChangedAt: Date,
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Update passwordChangedAt when password changes
userSchema.pre('save', function (next) {
  if (!this.isModified('password') || this.isNew) return next();
  this.passwordChangedAt = Date.now() - 1000;
  next();
});

// Compare password
userSchema.methods.correctPassword = async function (candidate, hashed) {
  return await bcrypt.compare(candidate, hashed);
};

// Sign JWT
userSchema.methods.signToken = function () {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

// Check if password changed after token issued
userSchema.methods.changedPasswordAfter = function (jwtTimestamp) {
  if (this.passwordChangedAt) {
    return parseInt(this.passwordChangedAt.getTime() / 1000, 10) > jwtTimestamp;
  }
  return false;
};

// Virtual: full name
userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

module.exports = mongoose.model('User', userSchema);
