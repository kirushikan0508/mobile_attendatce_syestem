const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const Student = require('../models/Student');
const Lecturer = require('../models/Lecturer');
const User = require('../models/User');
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

    // Check for existing user (unified collection)
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        error: 'Email is already registered',
      });
    }

    const existingId = await User.findOne({ studentId: student_id });
    if (existingId) {
      return res.status(400).json({
        success: false,
        error: 'Student ID already exists',
      });
    }

    // Create student as a unified User
    const student = await User.create({
      studentId: student_id, // Map the field name to 'studentId' as per User schema
      name,
      email,
      password,
      role: 'student',
      department: course || 'N/A', // Mapping course to department for metadata
    });

    // Generate token with role
    const token = generateToken(student._id, 'student');

    logger.info(`[Auth] Student registered: ${student.email} | DB_ID: ${student._id} | STU_ID: ${student.studentId}`);

    res.status(201).json({
      success: true,
      token,
      role: 'student',
      user: {
        id: student._id,
        student_id: student.studentId, // Use the schema-correct camelCase property
        name: student.name,
        email: student.email,
        course: student.department, // Map back to course as expected by frontend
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

    // Check for existing user (unified collection)
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        error: 'Email is already registered',
      });
    }

    // Create lecturer as a unified User
    const lecturer = await User.create({
      name,
      email,
      password,
      role: 'lecturer', // Restoring 'lecturer' to match existing routes/frontend
      department: 'Faculty',
    });

    // Generate token with role
    const token = generateToken(lecturer._id, 'lecturer');

    logger.info(`Lecturer registered: ${lecturer.email}`);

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

    // Find user and include password field
    const student = await User.findOne({ email, role: 'student' }).select('+password');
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

    // Find user (accepting either 'lecturer' or 'teacher' as valid synonyms)
    const lecturer = await User.findOne({ 
      email, 
      role: { $in: ['lecturer', 'teacher'] } 
    }).select('+password');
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

// ─────────────────────────────────────────────────────────
// 4. PUT /api/auth/profile
//    Update user profile data
// ─────────────────────────────────────────────────────────
exports.updateProfile = async (req, res) => {
  try {
    const { name, department } = req.body;
    const userId = req.user.id;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    if (name) user.name = name;
    if (department) user.department = department;

    await user.save();

    const updatedUser = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      student_id: user.studentId,
      course: user.department,
    };

    logger.info(`Profile updated for user: ${user.email}`);

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser,
    });
  } catch (error) {
    logger.error(`Update profile error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Server error while updating profile',
    });
  }
};

