const express = require('express');
const router = express.Router();
const {
  registerStudent,
  registerLecturer,
  loginStudent,
  loginLecturer,
} = require('../controllers/authController');

// ── Registration ─────────────────────────────────────────
router.post('/register/student', registerStudent);
router.post('/register/lecturer', registerLecturer);

// ── Login ────────────────────────────────────────────────
router.post('/login/student', loginStudent);
router.post('/login/lecturer', loginLecturer);

module.exports = router;
