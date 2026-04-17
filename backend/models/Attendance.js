const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    attendance_id: {
      type: String,
      required: [true, 'Attendance ID is required'],
      unique: true,
      trim: true,
    },
    student_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student ID is required'],
    },
    session_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'QRSession',
      required: [true, 'Session ID is required'],
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
    },
    status: {
      type: String,
      enum: {
        values: ['present', 'absent'],
        message: 'Status must be either present or absent',
      },
      default: 'absent',
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

// Prevent duplicate attendance: one student per session
attendanceSchema.index({ student_id: 1, session_id: 1 }, { unique: true });
attendanceSchema.index({ session_id: 1 });
attendanceSchema.index({ student_id: 1, date: -1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
