const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Student = require('../models/Student');
const Lecturer = require('../models/Lecturer');
const logger = require('../utils/logger');

// ── Helper: generate role-based JWT ─────────────────────
const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
  );
};

// ─────────────────────────────────────────────────────────
// 1. POST /api/auth/register/student
// ─────────────────────────────────────────────────────────
exports.registerStudent = async (req, res) => {
  try {
    const { student_id, name, email, password, course } = req.body;

    // Validate required fields
    if (!student_id || !name || !email || !password || !course) {
      return res.status(400).json({
        success: false,
        error: 'All fields are required: student_id, name, email, password, course',
      });
    }

    // Check for existing student
    const existingEmail = await Student.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        error: 'Email is already registered',
      });
    }

    const existingId = await Student.findOne({ student_id });
    if (existingId) {
      return res.status(400).json({
        success: false,
        error: 'Student ID already exists',
      });
    }

    // Create student (password is hashed by the pre-save hook)
    const student = await Student.create({
      student_id,
      name,
      email,
      password,
      course,
    });

    // Generate token with role
    const token = generateToken(student._id, 'student');

    logger.info(`Student registered: ${student.email} (${student.student_id})`);

    res.status(201).json({
      success: true,
      token,
      role: 'student',
      user: {
        id: student._id,
        student_id: student.student_id,
        name: student.name,
        email: student.email,
        course: student.course,
      },
    });
  } catch (error) {
    logger.error(`Student registration error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Server error during registration',
    });
  }
};

// ─────────────────────────────────────────────────────────
// 2. POST /api/auth/register/lecturer
// ─────────────────────────────────────────────────────────
exports.registerLecturer = async (req, res) => {
  try {
    const { lecturer_id, name, email, password } = req.body;

    // Validate required fields
    if (!lecturer_id || !name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'All fields are required: lecturer_id, name, email, password',
      });
    }

    // Check for existing lecturer
    const existingEmail = await Lecturer.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        error: 'Email is already registered',
      });
    }

    const existingId = await Lecturer.findOne({ lecturer_id });
    if (existingId) {
      return res.status(400).json({
        success: false,
        error: 'Lecturer ID already exists',
      });
    }

    // Create lecturer (password is hashed by the pre-save hook)
    const lecturer = await Lecturer.create({
      lecturer_id,
      name,
      email,
      password,
    });

    // Generate token with role
    const token = generateToken(lecturer._id, 'lecturer');

    logger.info(`Lecturer registered: ${lecturer.email} (${lecturer.lecturer_id})`);

    res.status(201).json({
      success: true,
      token,
      role: 'lecturer',
      user: {
        id: lecturer._id,
        lecturer_id: lecturer.lecturer_id,
        name: lecturer.name,
        email: lecturer.email,
      },
    });
  } catch (error) {
    logger.error(`Lecturer registration error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Server error during registration',
    });
  }
};

// ─────────────────────────────────────────────────────────
// 3. POST /api/auth/login/student
// ─────────────────────────────────────────────────────────
exports.loginStudent = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required',
      });
    }

    // Find student and include password field
    const student = await Student.findOne({ email }).select('+password');
    if (!student) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password',
      });
    }

    // Compare password
    const isMatch = await student.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password',
      });
    }

    // Generate token with role
    const token = generateToken(student._id, 'student');

    logger.info(`Student logged in: ${student.email}`);

    res.status(200).json({
      success: true,
      token,
      role: 'student',
      user: {
        id: student._id,
        student_id: student.student_id,
        name: student.name,
        email: student.email,
        course: student.course,
      },
    });
  } catch (error) {
    logger.error(`Student login error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Server error during login',
    });
  }
};

// ─────────────────────────────────────────────────────────
// 4. POST /api/auth/login/lecturer
// ─────────────────────────────────────────────────────────
exports.loginLecturer = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required',
      });
    }

    // Find lecturer and include password field
    const lecturer = await Lecturer.findOne({ email }).select('+password');
    if (!lecturer) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password',
      });
    }

    // Compare password
    const isMatch = await lecturer.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password',
      });
    }

    // Generate token with role
    const token = generateToken(lecturer._id, 'lecturer');

    logger.info(`Lecturer logged in: ${lecturer.email}`);

    res.status(200).json({
      success: true,
      token,
      role: 'lecturer',
      user: {
        id: lecturer._id,
        lecturer_id: lecturer.lecturer_id,
        name: lecturer.name,
        email: lecturer.email,
      },
    });
  } catch (error) {
    logger.error(`Lecturer login error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Server error during login',
    });
  }
};
