const crypto = require('crypto');
const axios = require('axios');
const Attendance = require('../models/Attendance');
const QRSession = require('../models/QRSession');
const { haversineDistance } = require('../utils/haversine');
const logger = require('../utils/logger');

// ─────────────────────────────────────────────────────────
// POST /api/attendance/mark
// Main attendance route requiring QR, Location, and Face
// ─────────────────────────────────────────────────────────
exports.markAttendance = async (req, res) => {
  try {
    const { session_id, qr_token, face_image, latitude, longitude } = req.body;

    // ── 0. Initial Validation ────────────────────────────
    if (
      !session_id ||
      !qr_token ||
      !face_image ||
      latitude === undefined ||
      longitude === undefined
    ) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: session_id, qr_token, face_image, latitude, longitude',
      });
    }

    // ── 1. Validate QR Session ───────────────────────────
    const session = await QRSession.findOne({ session_id });
    if (!session) {
      return res.status(404).json({ success: false, error: 'Session not found' });
    }

    if (!session.is_active) {
      return res.status(400).json({ success: false, error: 'Session is inactive' });
    }

    if (session.qr_code !== qr_token) {
      return res.status(400).json({ success: false, error: 'Invalid QR code token' });
    }

    if (new Date() > session.expiry_time) {
      session.is_active = false;
      await session.save();
      return res.status(400).json({ success: false, error: 'QR code has expired' });
    }

    // ── 2. Call Location Verification ────────────────────
    if (
      !session.allowed_location ||
      session.allowed_location.latitude === undefined
    ) {
      return res.status(500).json({
        success: false,
        error: 'Session configuration error: no allowed location defined',
      });
    }

    const distance = haversineDistance(
      latitude,
      longitude,
      session.allowed_location.latitude,
      session.allowed_location.longitude
    );

    if (distance > session.allowed_location.radius) {
      const distanceRounded = Math.round(distance);
      return res.status(400).json({
        success: false,
        error: `Location verification failed. You are ${distanceRounded}m away from the class (max allowed: ${session.allowed_location.radius}m).`,
      });
    }

    // ── 3. Call Face Verification Identity ───────────────
    const faceServiceUrl = process.env.FACE_SERVICE_URL || 'http://localhost:8000';
    
    logger.info(`[Attendance] Attempting face verification for Student_ID: ${req.user.id} at URL: ${faceServiceUrl}/verify-face`);

    let faceResponse;
    try {
      faceResponse = await axios.post(`${faceServiceUrl}/verify-face`, {
        // We pass the unique Mongo id, as this is used effectively as the student identifier
        student_id: req.user.id.toString(),
        image: face_image,
      });
    } catch (err) {
      return res.status(400).json({
        success: false,
        error: err.response?.data?.detail || 'Face verification service error',
      });
    }

    if (!faceResponse.data.match) {
      return res.status(400).json({
        success: false,
        error: `Face identity verification failed: ${faceResponse.data.message}`,
        confidence: faceResponse.data.confidence,
      });
    }

    // ── 4. Save Attendance as "present" ──────────────────
    // Prevent duplicates (though Mongoose index also handles this)
    const existing = await Attendance.findOne({
      student_id: req.user.id,
      session_id: session._id,
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        error: 'Attendance already recorded for this session',
      });
    }

    const attendance_id = `ATT-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
    const attendance = await Attendance.create({
      attendance_id,
      student_id: req.user.id,
      session_id: session._id,
      date: new Date(),
      status: 'present',
    });

    logger.info(`Attendance marked successfully: student ${req.user.id} -> session ${session_id}`);

    return res.status(201).json({
      success: true,
      message: 'Attendance marked successfully',
      attendance: {
        attendance_id: attendance.attendance_id,
        date: attendance.date,
        status: attendance.status,
      },
      verification_details: {
        location_distance_metres: Math.round(distance),
        face_confidence: faceResponse.data.confidence,
      },
    });

  } catch (error) {
    logger.error(`Mark attendance error: ${error.message}`);
    return res.status(500).json({
      success: false,
      error: 'Server error marking attendance',
    });
  }
};

// ─────────────────────────────────────────────────────────
// GET /api/attendance/my-history
// Student fetches own attendance using JWT identity
// ─────────────────────────────────────────────────────────
exports.getMyAttendanceHistory = async (req, res) => {
  try {
    const studentMongoId = req.user.id;

    const records = await Attendance.find({ student_id: studentMongoId })
      .populate({
        path: 'session_id',
        select: 'session_id date_time course_id is_active lecturer_id',
        populate: { path: 'lecturer_id', select: 'name' }
      })
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: records.length,
      records,
    });
  } catch (error) {
    logger.error(`Get my attendance history error: ${error.message}`);
    res.status(500).json({ success: false, error: 'Server error fetching attendance history' });
  }
};

// ─────────────────────────────────────────────────────────
// 1. GET /api/attendance/session/:session_id
// Get all student attendance for a given session
// ─────────────────────────────────────────────────────────
exports.getSessionAttendance = async (req, res) => {
  try {
    const { session_id } = req.params;
    
    // Find the internal Mongo id for the session string
    const session = await QRSession.findOne({ session_id });
    if (!session) {
      return res.status(404).json({ success: false, error: 'Session not found' });
    }

    const records = await Attendance.find({ session_id: session._id })
      .populate('student_id', 'student_id name email course')
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: records.length,
      records,
    });
  } catch (error) {
    logger.error(`Get session attendance error: ${error.message}`);
    res.status(500).json({ success: false, error: 'Server error fetching session attendance' });
  }
};

// ─────────────────────────────────────────────────────────
// 2. GET /api/attendance/student/:student_id
// Get full attendance history for a specific student ID (string)
// ─────────────────────────────────────────────────────────
exports.getStudentAttendance = async (req, res) => {
  try {
    const { student_id } = req.params;
    
    const Student = require('../models/Student');
    const student = await Student.findOne({ student_id });
    if (!student) {
      return res.status(404).json({ success: false, error: 'Student not found' });
    }

    const records = await Attendance.find({ student_id: student._id })
      .populate({
        path: 'session_id',
        select: 'session_id date_time course_id is_active lecturer_id',
        populate: { path: 'lecturer_id', select: 'name' }
      })
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      student: { name: student.name, student_id: student.student_id, course: student.course },
      count: records.length,
      records,
    });
  } catch (error) {
    logger.error(`Get student attendance error: ${error.message}`);
    res.status(500).json({ success: false, error: 'Server error fetching student attendance' });
  }
};

// ─────────────────────────────────────────────────────────
// 3. GET /api/attendance/report/:course_id
// Get attendance percentage per student for a course
// ─────────────────────────────────────────────────────────
exports.getCourseReport = async (req, res) => {
  try {
    const { course_id } = req.params;

    // Find all sessions for this course
    const sessions = await QRSession.find({ course_id });
    if (sessions.length === 0) {
      return res.status(404).json({ success: false, error: 'No sessions found for this course' });
    }
    
    const sessionIds = sessions.map(s => s._id);
    const totalSessions = sessions.length;

    // Aggregate attendance per student across these sessions
    const report = await Attendance.aggregate([
      { $match: { session_id: { $in: sessionIds }, status: 'present' } },
      { 
        $group: { 
          _id: '$student_id', 
          attendedCount: { $sum: 1 } 
        } 
      },
      {
        $lookup: {
          from: 'students',
          localField: '_id',
          foreignField: '_id',
          as: 'student_info'
        }
      },
      { $unwind: '$student_info' },
      {
        $project: {
          _id: 0,
          student_id: '$student_info.student_id',
          name: '$student_info.name',
          email: '$student_info.email',
          course: '$student_info.course',
          attended: '$attendedCount',
          total_sessions: totalSessions,
          attendance_percentage: { 
            $round: [{ $multiply: [{ $divide: ['$attendedCount', totalSessions] }, 100] }, 1] 
          }
        }
      },
      { $sort: { attendance_percentage: -1 } }
    ]);

    res.status(200).json({
      success: true,
      course_id,
      total_sessions: totalSessions,
      report,
    });
  } catch (error) {
    logger.error(`Get course report error: ${error.message}`);
    res.status(500).json({ success: false, error: 'Server error generating report' });
  }
};
