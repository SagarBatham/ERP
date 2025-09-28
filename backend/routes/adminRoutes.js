const express = require('express');
const { body, validationResult } = require('express-validator');
const Course = require('../models/Course');
const Student = require('../models/Student');
const Grade = require('../models/Grade');
const { protect, authorize } = require('../middleware/auth');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// All routes require authentication and admin role
router.use(protect);
router.use(authorize('admin'));

// Validation middleware
const courseValidation = [
  body('code').trim().notEmpty().withMessage('Course code is required'),
  body('name').trim().notEmpty().withMessage('Course name is required'),
  body('credits').isInt({ min: 1, max: 10 }).withMessage('Credits must be between 1 and 10'),
  body('department').trim().notEmpty().withMessage('Department is required'),
  body('semester').isInt({ min: 1, max: 8 }).withMessage('Semester must be between 1 and 8')
];

const gradeValidation = [
  body('studentId').isMongoId().withMessage('Valid student ID is required'),
  body('courseId').isMongoId().withMessage('Valid course ID is required'),
  body('assessmentType').isIn(['Assignment', 'Quiz', 'Midterm', 'Final', 'Project']).withMessage('Invalid assessment type'),
  body('assessmentName').trim().notEmpty().withMessage('Assessment name is required'),
  body('maximumMarks').isFloat({ min: 1 }).withMessage('Maximum marks must be greater than 0'),
  body('obtainedMarks').isFloat({ min: 0 }).withMessage('Obtained marks must be 0 or greater'),
  body('grade').isIn(['A', 'B', 'C', 'D', 'F', 'I']).withMessage('Invalid grade')
];

// Create a new course
router.post('/courses', courseValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { code, name, credits, department, program, semester, description, faculty, capacity, schedule } = req.body;

    const courseExists = await Course.findOne({ code });
    if (courseExists) {
      return res.status(400).json({ message: 'Course with this code already exists' });
    }

    const course = await Course.create({
      code,
      name,
      credits,
      department,
      program,
      semester,
      description,
      faculty,
      capacity: capacity || 60,
      schedule
    });

    res.status(201).json({
      success: true,
      data: course
    });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all courses
router.get('/courses', async (req, res) => {
  try {
    const { department, semester, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;
    
    let filter = {};
    if (department) filter.department = department;
    if (semester) filter.semester = semester;

    const courses = await Course.find(filter)
      .populate('faculty', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Course.countDocuments(filter);

    res.json({
      success: true,
      count: courses.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: courses
    });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update course
router.put('/courses/:id', courseValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    let course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    course = await Course.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('faculty', 'name email');

    res.json({
      success: true,
      data: course
    });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete course
router.delete('/courses/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if there are any grades associated with this course
    const gradesCount = await Grade.countDocuments({ course: req.params.id });
    if (gradesCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete course. There are grades associated with this course.' 
      });
    }

    await Course.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Course deleted successfully'
    });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all students
router.get('/students', async (req, res) => {
  try {
    const { department, semester, status, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;
    
    let filter = {};
    if (department) filter.department = department;
    if (semester) filter.semester = semester;
    if (status) filter.status = status;

    const students = await Student.find(filter)
      .populate('user', 'name email avatar isActive lastLogin')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Student.countDocuments(filter);

    res.json({
      success: true,
      count: students.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: students
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Assign grade to student
router.post('/grades', gradeValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { 
      studentId, 
      courseId, 
      semester,
      assessmentType,
      assessmentName,
      maximumMarks,
      obtainedMarks,
      grade,
      feedback,
      isPublished = false
    } = req.body;

    // Verify student exists
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Verify course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Calculate percentage
    const percentage = ((obtainedMarks / maximumMarks) * 100).toFixed(2);

    // Check if grade already exists for this assessment
    const existingGrade = await Grade.findOne({
      student: studentId,
      course: courseId,
      assessmentType,
      assessmentName
    });

    if (existingGrade) {
      return res.status(400).json({ 
        message: 'Grade already exists for this assessment. Use PUT to update.' 
      });
    }

    const newGrade = await Grade.create({
      student: studentId,
      course: courseId,
      semester,
      assessmentType,
      assessmentName,
      maximumMarks,
      obtainedMarks,
      percentage: parseFloat(percentage),
      grade,
      gradedBy: req.user._id,
      feedback,
      isPublished
    });

    const populatedGrade = await Grade.findById(newGrade._id)
      .populate('student', 'name studentId')
      .populate('course', 'name code')
      .populate('gradedBy', 'name');

    res.status(201).json({
      success: true,
      data: populatedGrade
    });
  } catch (error) {
    console.error('Assign grade error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update grade
router.put('/grades/:id', gradeValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    let grade = await Grade.findById(req.params.id);
    if (!grade) {
      return res.status(404).json({ message: 'Grade not found' });
    }

    const { maximumMarks, obtainedMarks } = req.body;
    if (maximumMarks && obtainedMarks) {
      req.body.percentage = ((obtainedMarks / maximumMarks) * 100).toFixed(2);
    }

    grade = await Grade.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('student', 'name studentId')
     .populate('course', 'name code')
     .populate('gradedBy', 'name');

    res.json({
      success: true,
      data: grade
    });
  } catch (error) {
    console.error('Update grade error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all grades
router.get('/grades', async (req, res) => {
  try {
    const { studentId, courseId, semester, isPublished, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;
    
    let filter = {};
    if (studentId) filter.student = studentId;
    if (courseId) filter.course = courseId;
    if (semester) filter.semester = semester;
    if (isPublished !== undefined) filter.isPublished = isPublished === 'true';

    const grades = await Grade.find(filter)
      .populate('student', 'name studentId')
      .populate('course', 'name code')
      .populate('gradedBy', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Grade.countDocuments(filter);

    res.json({
      success: true,
      count: grades.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: grades
    });
  } catch (error) {
    console.error('Get grades error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Branding config endpoints (serve and update frontend/config/institute.json)
router.get('/branding', async (req, res) => {
  try {
    const cfgPath = path.join(__dirname, '../frontend/config/institute.json');
    const data = fs.readFileSync(cfgPath, 'utf-8');
    res.json({ success: true, data: JSON.parse(data) });
  } catch (error) {
    console.error('Read branding error:', error);
    res.status(500).json({ success: false, message: 'Unable to read branding config' });
  }
});

router.put('/branding', async (req, res) => {
  try {
    const cfgPath = path.join(__dirname, '../frontend/config/institute.json');
    const allowed = ['instituteName','shortName','motto','logoUrl','faviconUrl','addressLine1','addressLine2','city','state','pin','phone','email'];
    const incoming = {};
    Object.keys(req.body || {}).forEach(k=>{ if (allowed.includes(k)) incoming[k] = req.body[k]; });
    const prev = JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));
    const next = { ...prev, ...incoming };
    fs.writeFileSync(cfgPath, JSON.stringify(next, null, 2), 'utf-8');
    res.json({ success: true, data: next });
  } catch (error) {
    console.error('Write branding error:', error);
    res.status(500).json({ success: false, message: 'Unable to write branding config' });
  }
});

// Dashboard statistics
router.get('/dashboard/stats', async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments({ status: 'Active' });
    const totalCourses = await Course.countDocuments({ isActive: true });
    const totalGrades = await Grade.countDocuments();
    
    const studentsByDepartment = await Student.aggregate([
      { $match: { status: 'Active' } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const gradeDistribution = await Grade.aggregate([
      { $match: { isPublished: true } },
      { $group: { _id: '$grade', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      data: {
        totalStudents,
        totalCourses,
        totalGrades,
        studentsByDepartment,
        gradeDistribution
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;