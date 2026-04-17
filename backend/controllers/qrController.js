const crypto = require('crypto');
const QRCode = require('qrcode');
const QRSession = require('../models/QRSession');
const logger = require('../utils/logger');

// ─────────────────────────────────────────────────────────
// 1. POST /api/qr/generate
//    Lecturer generates a QR code for a session
// ─────────────────────────────────────────────────────────
exports.generateQR = async (req, res) => {
  try {
    const { course_id, latitude, longitude } = req.body;

    // Validate input
    if (!course_id) {
      return res.status(400).json({
        success: false,
        error: 'course_id is required',
      });
    }

    // Generate unique session ID and QR token
    const session_id = `SESSION-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
    const qr_token = crypto.randomBytes(32).toString('hex');

    // Set expiry to 15 minutes from now
    const now = new Date();
    const expiry_time = new Date(now.getTime() + 15 * 60 * 1000); // 15 minutes

    // Build the QR payload (this is what gets encoded into the QR image)
    const qrPayload = JSON.stringify({
      session_id,
      course_id,
      token: qr_token,
      lecturer_id: req.user.id,
      expires: expiry_time.toISOString(),
    });

    // Generate QR code as base64 data URI
    const qr_code_base64 = await QRCode.toDataURL(qrPayload, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      width: 400,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    });

    // Store session in MongoDB
    const session = await QRSession.create({
      session_id,
      lecturer_id: req.user.id,
      qr_code: qr_token,
      date_time: now,
      expiry_time,
      course_id,
      is_active: true,
      allowed_location:
        latitude !== undefined && longitude !== undefined
          ? { latitude, longitude, radius: 100 }
          : undefined,
    });

    logger.info(`QR session created: ${session_id} for course ${course_id} (expires: ${expiry_time.toISOString()})`);

    res.status(201).json({
      success: true,
      session: {
        session_id: session.session_id,
        course_id: session.course_id,
        date_time: session.date_time,
        expiry_time: session.expiry_time,
        is_active: session.is_active,
        allowed_location: session.allowed_location || null,
      },
      qr_code: qr_code_base64, // Base64 PNG image
    });
  } catch (error) {
    logger.error(`QR generate error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Server error while generating QR code',
    });
  }
};

// ─────────────────────────────────────────────────────────
// 2. POST /api/qr/validate
//    Student submits scanned QR data for validation
// ─────────────────────────────────────────────────────────
exports.validateQR = async (req, res) => {
  try {
    const { session_id, token } = req.body;

    // Validate input
    if (!session_id || !token) {
      return res.status(400).json({
        success: false,
        error: 'session_id and token are required',
      });
    }

    // Find the session in the database
    const session = await QRSession.findOne({ session_id }).populate(
      'lecturer_id',
      'name email lecturer_id',
    );

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Session not found — invalid QR code',
      });
    }

    // Check if session is active
    if (!session.is_active) {
      return res.status(400).json({
        success: false,
        error: 'This session has been deactivated',
      });
    }

    // Check if QR token matches
    if (session.qr_code !== token) {
      return res.status(400).json({
        success: false,
        error: 'Invalid QR code token',
      });
    }

    // Check if session has expired (15-minute window)
    const now = new Date();
    if (now > session.expiry_time) {
      // Mark session as inactive
      session.is_active = false;
      await session.save();

      return res.status(400).json({
        success: false,
        error: 'QR code has expired. Please ask the lecturer to generate a new one.',
        expired_at: session.expiry_time,
      });
    }

    // QR is valid — return session details
    logger.info(`QR validated: ${session_id} by student ${req.user.id}`);

    res.status(200).json({
      success: true,
      message: 'QR code is valid',
      session: {
        session_id: session.session_id,
        course_id: session.course_id,
        lecturer: session.lecturer_id,
        date_time: session.date_time,
        expiry_time: session.expiry_time,
        is_active: session.is_active,
      },
    });
  } catch (error) {
    logger.error(`QR validate error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Server error while validating QR code',
    });
  }
};
