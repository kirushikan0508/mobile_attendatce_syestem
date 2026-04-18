const express = require('express');
const router = express.Router();
const { 
  markAttendance,
  getSessionAttendance,
  getStudentAttendance,
  getMyAttendanceHistory,
  getCourseReport
} = require('../controllers/attendanceController');
const { verifyToken, authorizeRoles } = require('../middleware/verifyToken');

// POST /api/attendance/mark -> Student only
router.post('/mark', verifyToken, authorizeRoles('student'), markAttendance);

// GET /api/attendance/my-history -> Student fetches own history using JWT identity
router.get('/my-history', verifyToken, authorizeRoles('student'), getMyAttendanceHistory);

// GET routes -> Lecturer only
router.get('/session/:session_id', verifyToken, authorizeRoles('lecturer'), getSessionAttendance);
router.get('/student/:student_id', verifyToken, authorizeRoles('lecturer'), getStudentAttendance);
router.get('/report/:course_id', verifyToken, authorizeRoles('lecturer'), getCourseReport);

module.exports = router;
