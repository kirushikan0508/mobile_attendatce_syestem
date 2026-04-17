const mongoose = require('mongoose');

const qrSessionSchema = new mongoose.Schema(
  {
    session_id: {
      type: String,
      required: [true, 'Session ID is required'],
      unique: true,
      trim: true,
    },
    lecturer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lecturer',
      required: [true, 'Lecturer ID is required'],
    },
    qr_code: {
      type: String,
      required: [true, 'QR code is required'],
    },
    date_time: {
      type: Date,
      required: [true, 'Date and time is required'],
      default: Date.now,
    },
    expiry_time: {
      type: Date,
      required: [true, 'Expiry time is required'],
    },
    course_id: {
      type: String,
      required: [true, 'Course ID is required'],
      trim: true,
    },
    is_active: {
      type: Boolean,
      default: true,
    },
    allowed_location: {
      latitude: {
        type: Number,
        min: -90,
        max: 90,
      },
      longitude: {
        type: Number,
        min: -180,
        max: 180,
      },
      radius: {
        type: Number,
        default: 100, // Allowed radius in metres
      },
    },
  },
  {
    timestamps: true,
  },
);

// Indexes for common queries
qrSessionSchema.index({ lecturer_id: 1 });
qrSessionSchema.index({ course_id: 1, date_time: -1 });
qrSessionSchema.index({ is_active: 1 });
qrSessionSchema.index({ qr_code: 1 });

module.exports = mongoose.model('QRSession', qrSessionSchema);
