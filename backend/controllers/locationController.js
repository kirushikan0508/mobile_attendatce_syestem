const QRSession = require('../models/QRSession');
const { haversineDistance } = require('../utils/haversine');
const logger = require('../utils/logger');

const ALLOWED_RADIUS_METRES = 100; // 100-metre threshold

// ─────────────────────────────────────────────────────────
// POST /api/location/verify
//
// Accepts student's GPS coordinates and the session_id,
// compares against the session's allowed location using
// the Haversine formula. Returns { withinRange: true/false }
// ─────────────────────────────────────────────────────────
exports.verifyLocation = async (req, res) => {
  try {
    const { session_id, latitude, longitude } = req.body;

    // ── Input validation ─────────────────────────────────
    if (!session_id) {
      return res.status(400).json({
        success: false,
        error: 'session_id is required',
      });
    }

    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        success: false,
        error: 'latitude and longitude are required',
      });
    }

    if (typeof latitude !== 'number' || typeof longitude !== 'number') {
      return res.status(400).json({
        success: false,
        error: 'latitude and longitude must be numbers',
      });
    }

    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return res.status(400).json({
        success: false,
        error: 'Invalid GPS coordinates',
      });
    }

    // ── Find the session ─────────────────────────────────
    const session = await QRSession.findOne({ session_id });

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Session not found',
      });
    }

    if (!session.is_active) {
      return res.status(400).json({
        success: false,
        error: 'Session is no longer active',
      });
    }

    // ── Check if session has allowed location set ────────
    if (
      !session.allowed_location ||
      session.allowed_location.latitude === undefined ||
      session.allowed_location.longitude === undefined
    ) {
      return res.status(400).json({
        success: false,
        error: 'No allowed location configured for this session',
      });
    }

    // ── Calculate distance using Haversine formula ───────
    const distance = haversineDistance(
      latitude,
      longitude,
      session.allowed_location.latitude,
      session.allowed_location.longitude,
    );

    const distanceRounded = Math.round(distance * 100) / 100; // 2 decimal places
    const withinRange = distance <= ALLOWED_RADIUS_METRES;

    logger.info(
      `Location verify: student ${req.user.id} → session ${session_id} | ` +
      `distance: ${distanceRounded}m | withinRange: ${withinRange}`
    );

    res.status(200).json({
      success: true,
      withinRange,
      distance: distanceRounded,
      threshold: ALLOWED_RADIUS_METRES,
      unit: 'metres',
      student_location: { latitude, longitude },
      session_location: session.allowed_location,
    });
  } catch (error) {
    logger.error(`Location verify error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Server error during location verification',
    });
  }
};
