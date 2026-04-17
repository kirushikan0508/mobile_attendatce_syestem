const express = require('express');
const router = express.Router();
const { generateQR, validateQR } = require('../controllers/qrController');
const { verifyToken, authorizeRoles } = require('../middleware/verifyToken');

// Both routes require authentication
router.use(verifyToken);

// POST /api/qr/generate — Lecturer only
router.post('/generate', authorizeRoles('lecturer'), generateQR);

// POST /api/qr/validate — Student only
router.post('/validate', authorizeRoles('student'), validateQR);

module.exports = router;
