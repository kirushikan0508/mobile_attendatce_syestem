const express = require('express');
const router = express.Router();
const { getSessionsByLecturer, endSession } = require('../controllers/sessionController');
const { verifyToken, authorizeRoles } = require('../middleware/verifyToken');

// GET /api/sessions/lecturer/:lecturer_id
router.get('/lecturer/:lecturer_id', verifyToken, authorizeRoles('lecturer'), getSessionsByLecturer);

// POST /api/sessions/:session_id/end
router.post('/:session_id/end', verifyToken, authorizeRoles('lecturer'), endSession);

module.exports = router;
