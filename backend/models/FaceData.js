const mongoose = require('mongoose');

const faceDataSchema = new mongoose.Schema(
  {
    face_id: {
      type: String,
      required: [true, 'Face ID is required'],
      unique: true,
      trim: true,
    },
    student_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student ID is required'],
    },
    face_encoding: {
      type: [Number], // 128-dimensional face encoding vector from dlib
      required: [true, 'Face encoding is required'],
      validate: {
        validator: function (arr) {
          return arr.length > 0;
        },
        message: 'Face encoding array cannot be empty',
      },
    },
  },
  {
    timestamps: true,
  },
);

// Index for fast lookups by student
faceDataSchema.index({ student_id: 1 });

module.exports = mongoose.model('FaceData', faceDataSchema);
