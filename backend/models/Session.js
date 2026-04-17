const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    qrCode: {
      token: { type: String },
      expiresAt: { type: Date },
      hash: { type: String },
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'cancelled'],
      default: 'active',
    },
    location: {
      latitude: Number,
      longitude: Number,
      radius: { type: Number, default: 100 }, // metres
    },
    startTime: {
      type: Date,
      default: Date.now,
    },
    endTime: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

sessionSchema.index({ course: 1, date: -1 });
sessionSchema.index({ 'qrCode.token': 1 });

module.exports = mongoose.model('Session', sessionSchema);
