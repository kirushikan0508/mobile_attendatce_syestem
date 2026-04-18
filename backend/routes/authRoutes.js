const express = require('express');
const router = express.Router();
const {
  registerStudent,
  registerLecturer,
  loginStudent,
  loginLecturer,
  updateProfile,
} = require('../controllers/authController');
const { verifyToken } = require('../middleware/verifyToken');

// ── Registration ─────────────────────────────────────────
router.post('/register/student', registerStudent);
router.post('/register/lecturer', registerLecturer);

// ── Login ────────────────────────────────────────────────
router.post('/login/student', loginStudent);
router.post('/login/lecturer', loginLecturer);

// ── Profile ──────────────────────────────────────────────
router.put('/profile', verifyToken, updateProfile);

module.exports = router;
