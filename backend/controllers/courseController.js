const Course = require('../models/Course');
const logger = require('../utils/logger');

// @desc    Create a new course
// @route   POST /api/courses
exports.createCourse = async (req, res) => {
  try {
    const { name, code, description, schedule, semester } = req.body;

    const course = await Course.create({
      name,
      code,
      description,
      teacher: req.user.id,
      schedule,
      semester,
    });

    logger.info(`Course created: ${course.code} by ${req.user.email}`);
    res.status(201).json({ course });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Course code already exists' });
    }
    logger.error(`Create course error: ${error.message}`);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Get all courses (teacher sees own, admin sees all)
// @route   GET /api/courses
exports.getCourses = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === 'teacher') {
      filter.teacher = req.user.id;
    } else if (req.user.role === 'student') {
      filter.students = req.user.id;
    }

    const courses = await Course.find(filter)
      .populate('teacher', 'name email')
      .sort('-createdAt');

    res.json({ courses });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Get single course
// @route   GET /api/courses/:id
exports.getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('teacher', 'name email')
      .populate('students', 'name email studentId');

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    res.json({ course });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Enroll a student into a course
// @route   POST /api/courses/:id/enroll
exports.enrollStudent = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const studentId = req.body.studentId || req.user.id;

    if (course.students.includes(studentId)) {
      return res.status(400).json({ error: 'Student already enrolled' });
    }

    course.students.push(studentId);
    await course.save();

    logger.info(`Student ${studentId} enrolled in ${course.code}`);
    res.json({ message: 'Enrolled successfully', course });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Update a course
// @route   PUT /api/courses/:id
exports.updateCourse = async (req, res) => {
  try {
    const course = await Course.findOneAndUpdate(
      { _id: req.params.id, teacher: req.user.id },
      req.body,
      { new: true, runValidators: true },
    );

    if (!course) {
      return res.status(404).json({ error: 'Course not found or unauthorized' });
    }

    res.json({ course });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
exports.deleteCourse = async (req, res) => {
  try {
    const course = await Course.findOneAndDelete({
      _id: req.params.id,
      teacher: req.user.id,
    });

    if (!course) {
      return res.status(404).json({ error: 'Course not found or unauthorized' });
    }

    res.json({ message: 'Course deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};
