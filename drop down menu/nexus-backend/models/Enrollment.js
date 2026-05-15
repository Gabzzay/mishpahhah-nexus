const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema(
  {
    user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User',   required: true },
    course:    { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    status:    { type: String, enum: ['pending','active','completed','cancelled'], default: 'pending' },
    progress:  { type: Number, default: 0, min: 0, max: 100 }, // percentage
    paidAmount:{ type: Number, default: 0 },
    paymentRef:{ type: String, default: '' },
    notes:     { type: String, default: '' },
    completedAt:{ type: Date },
  },
  { timestamps: true }
);

// One enrollment per user per course
enrollmentSchema.index({ user: 1, course: 1 }, { unique: true });

module.exports = mongoose.model('Enrollment', enrollmentSchema);
