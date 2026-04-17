const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    lecturer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lecturer',
      required: true,
    },
    session_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'QRSession',
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    is_read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Optimize query routing specifically for dashboard badges tracking unread
notificationSchema.index({ lecturer_id: 1, is_read: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
