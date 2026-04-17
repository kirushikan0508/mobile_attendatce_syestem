const QRSession = require('../models/QRSession');
const Lecturer = require('../models/Lecturer');
const logger = require('../utils/logger');

// ─────────────────────────────────────────────────────────
// GET /api/sessions/lecturer/:lecturer_id
// Get all sessions created by a specific lecturer
// ─────────────────────────────────────────────────────────
exports.getSessionsByLecturer = async (req, res) => {
  try {
    const { lecturer_id } = req.params;

    const lecturer = await Lecturer.findOne({ lecturer_id });
    if (!lecturer) {
      return res.status(404).json({ success: false, error: 'Lecturer not found' });
    }

    const sessions = await QRSession.find({ lecturer_id: lecturer._id })
      .sort({ date_time: -1 });

    res.status(200).json({
      success: true,
      count: sessions.length,
      lecturer: lecturer.name,
      sessions: sessions.map(session => ({
        session_id: session.session_id,
        course_id: session.course_id,
        date_time: session.date_time,
        expiry_time: session.expiry_time,
        is_active: session.is_active,
        allowed_location: session.allowed_location || null,
      })),
    });
  } catch (error) {
    logger.error(`Get sessions by lecturer error: ${error.message}`);
    res.status(500).json({ success: false, error: 'Server error fetching sessions' });
  }
};

// ─────────────────────────────────────────────────────────
// POST /api/sessions/:session_id/end
// Deactivate session and generate absence notification
// ─────────────────────────────────────────────────────────
exports.endSession = async (req, res) => {
  try {
    const { session_id } = req.params;

    // 1. Terminate the session natively
    const session = await QRSession.findOne({ session_id });
    if (!session) {
      return res.status(404).json({ success: false, error: 'Session not found' });
    }

    if (!session.is_active) {
       return res.status(400).json({ success: false, error: 'Session is already inactive' });
    }
    
    session.is_active = false;
    await session.save();

    // 2. Absence Math Engine
    const Student = require('../models/Student');
    const Attendance = require('../models/Attendance');
    const Notification = require('../models/Notification');

    // How many students enrolled total?
    const totalEnrolled = await Student.countDocuments({ course: session.course_id });
    
    // How many checked into THIS active session ID?
    const totalPresent = await Attendance.countDocuments({ session_id: session._id, status: 'present' });

    const totalAbsent = totalEnrolled - totalPresent;
    
    // Safety clamp (in rare edge cases of schema drifting, prevent negatives)
    const absentSafe = Math.max(0, totalAbsent); 

    // Create Notification tied directly back to the lecturer who launched it
    if (absentSafe > 0) {
      await Notification.create({
        lecturer_id: session.lecturer_id,
        session_id: session._id,
        message: `${absentSafe} students absent in ${session.course_id} today.`
      });
      logger.info(`Notification generated: ${absentSafe} absent in ${session_id}`);
    } else {
      await Notification.create({
        lecturer_id: session.lecturer_id,
        session_id: session._id,
        message: `Perfect! 100% attendance in ${session.course_id} today.`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Session closed and statistics computed securely.',
      stats: { enrolled: totalEnrolled, present: totalPresent, absent: absentSafe }
    });

  } catch (error) {
    logger.error(`End session error: ${error.message}`);
    res.status(500).json({ success: false, error: 'Server error finalizing the session' });
  }
};
