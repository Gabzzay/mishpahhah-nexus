const mongoose = require('mongoose');

const newsletterSchema = new mongoose.Schema(
  {
    email:       { type: String, required: true, unique: true, lowercase: true, trim: true },
    isActive:    { type: Boolean, default: true },
    source:      { type: String, default: 'website' }, // where they subscribed from
    unsubscribedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Newsletter', newsletterSchema);
