const express = require('express');
const { body, validationResult } = require('express-validator');
const Course = require('../models/Course');
const Student = require('../models/Student');
const Grade = require('../models/Grade');
const Attendance = require('../models/Attendance');
const Faculty = require('../models/Faculty');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication and faculty role
router.use(protect);
router.use(authorize('faculty'));

// Validation middleware
const gradeValidation = [
  body('studentId').isMongoId().withMessage('Valid student ID is required'),
  body('courseId').isMongoId().withMessage('Valid course ID is required'),
  body('assessmentType').isIn(['Assignment', 'Quiz', 'Midterm', 'Final', 'Project']).withMessage('Invalid assessment type'),
  body('assessmentName').trim().notEmpty().withMessage('Assessment name is required'),
  body('maximumMarks').isFloat({ min: 1 }).withMessage('Maximum marks must be greater than 0'),
  body('obtainedMarks').isFloat({ min: 0 }).withMessage('Obtained marks must be 0 or greater'),
  body('grade').isIn(['A', 'B', 'C', 'D', 'F', 'I']).withMessage('Invalid grade')
];

const attendanceValidation = [
  body('studentId').isMongoId().withMessage('Valid student ID is required'),
  body('courseId').isMongoId().withMessage('Valid course ID is required'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('status').isIn(['Present', 'Absent', 'Late', 'Excused']).withMessage('Status must be Present, Absent, Late, or Excused')
];

// Get faculty's assigned courses
router.get('/courses', async (req, res) => {
  try {
    // Find the faculty profile for this user
    const facultyProfile = await Faculty.findOne({ user: req.user._id });
    if (!facultyProfile) {
      return res.status(404).json({ message: 'Faculty profile not found' });
    }

    const courses = await Course.find({ faculty: facultyProfile._id, isActive: true })
      .populate('faculty', 'name email')
      .sort({ semester: 1, code: 1 });

    res.json({
      success: true,
      count: courses.length,
      data: courses
    });
  } catch (error) {
    console.error('Get faculty courses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get students enrolled in a specific course
router.get('/courses/:courseId/students', async (req, res) => {
  try {
    // Find the faculty profile for this user
    const facultyProfile = await Faculty.findOne({ user: req.user._id });
    if (!facultyProfile) {
      return res.status(404).json({ message: 'Faculty profile not found' });
    }

    const course = await Course.findOne({
      _id: req.params.courseId,
      faculty: facultyProfile._id,
      isActive: true
    });

    if (!course) {
      return res.status(404).json({ message: 'Course not found or not assigned to you' });
    }

    // In a real implementation, you'd have an enrollment collection
    // For now, return mock data or students from the course
    const students = await Student.find({ department: course.department, status: 'Active' })
      .populate('user', 'name email')
      .limit(50); // Limit for performance

    res.json({
      success: true,
      course: course.name,
      count: students.length,
      data: students
    });
  } catch (error) {
    console.error('Get course students error:', error);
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

    // Find the faculty profile for this user
    const facultyProfile = await Faculty.findOne({ user: req.user._id });
    if (!facultyProfile) {
      return res.status(404).json({ message: 'Faculty profile not found' });
    }

    // Verify the course is assigned to this faculty
    const course = await Course.findOne({
      _id: courseId,
      faculty: facultyProfile._id,
      isActive: true
    });

    if (!course) {
      return res.status(403).json({ message: 'You are not authorized to grade this course' });
    }

    // Verify student exists
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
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

    // Find the faculty profile for this user
    const facultyProfile = await Faculty.findOne({ user: req.user._id });
    if (!facultyProfile) {
      return res.status(404).json({ message: 'Faculty profile not found' });
    }

    // Verify the course is assigned to this faculty
    const course = await Course.findOne({
      _id: grade.course,
      faculty: facultyProfile._id,
      isActive: true
    });

    if (!course) {
      return res.status(403).json({ message: 'You are not authorized to update grades for this course' });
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

// Get grades for faculty's courses
router.get('/grades', async (req, res) => {
  try {
    const { courseId, studentId, semester, isPublished, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    // Find the faculty profile for this user
    const facultyProfile = await Faculty.findOne({ user: req.user._id });
    if (!facultyProfile) {
      return res.status(404).json({ message: 'Faculty profile not found' });
    }

    // First get courses assigned to this faculty
    const facultyCourses = await Course.find({ faculty: facultyProfile._id, isActive: true }).select('_id');
    const courseIds = facultyCourses.map(c => c._id);

    let filter = { course: { $in: courseIds } };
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

// Mark attendance
router.post('/attendance', attendanceValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { studentId, courseId, date, status, notes } = req.body;

    // Find the faculty profile for this user
    const facultyProfile = await Faculty.findOne({ user: req.user._id });
    if (!facultyProfile) {
      return res.status(404).json({ message: 'Faculty profile not found' });
    }

    // Verify the course is assigned to this faculty
    const course = await Course.findOne({
      _id: courseId,
      faculty: facultyProfile._id,
      isActive: true
    });

    if (!course) {
      return res.status(403).json({ message: 'You are not authorized to mark attendance for this course' });
    }

    // Verify student exists
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Check if attendance already exists for this date
    const existingAttendance = await Attendance.findOne({
      student: studentId,
      course: courseId,
      date: new Date(date)
    });

    if (existingAttendance) {
      return res.status(400).json({
        message: 'Attendance already marked for this date. Use PUT to update.'
      });
    }

    const attendance = await Attendance.create({
      student: studentId,
      course: courseId,
      date: new Date(date),
      status,
      recordedBy: req.user._id,
      notes
    });

    const populatedAttendance = await Attendance.findById(attendance._id)
      .populate('student', 'name studentId')
      .populate('course', 'name code')
      .populate('markedBy', 'name');

    res.status(201).json({
      success: true,
      data: populatedAttendance
    });
  } catch (error) {
    console.error('Mark attendance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Bulk mark attendance for multiple students
router.post('/attendance/bulk', async (req, res) => {
  try {
    const { courseId, date, attendance } = req.body;

    if (!courseId || !date || !Array.isArray(attendance)) {
      return res.status(400).json({ message: 'courseId, date and attendance array are required' });
    }

    // Find the faculty profile for this user
    const facultyProfile = await Faculty.findOne({ user: req.user._id });
    if (!facultyProfile) {
      return res.status(404).json({ message: 'Faculty profile not found' });
    }

    // Verify the course is assigned to this faculty
    const course = await Course.findOne({
      _id: courseId,
      faculty: facultyProfile._id,
      isActive: true
    });

    if (!course) {
      return res.status(403).json({ message: 'You are not authorized to mark attendance for this course' });
    }

    const results = [];

    for (const record of attendance) {
      const { studentId, status } = record;

      // Validate student
      const student = await Student.findOne({ studentId: studentId });
      if (!student) {
        results.push({ studentId, status, success: false, message: 'Student not found' });
        continue;
      }

      // Check if attendance exists
      let attendanceRecord = await Attendance.findOne({
        student: student._id,
        course: courseId,
        date: new Date(date)
      });

      if (attendanceRecord) {
        // Update existing
        attendanceRecord.status = status;
        attendanceRecord.recordedBy = req.user._id;
        await attendanceRecord.save();
        results.push({ studentId, status, success: true, message: 'Updated' });
      } else {
        // Create new
        attendanceRecord = await Attendance.create({
          student: student._id,
          course: courseId,
          date: new Date(date),
          status,
          recordedBy: req.user._id
        });
        results.push({ studentId, status, success: true, message: 'Created' });
      }
    }

    res.status(200).json({
      success: true,
      results
    });
  } catch (error) {
    console.error('Bulk mark attendance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update attendance
router.put('/attendance/:id', attendanceValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    let attendance = await Attendance.findById(req.params.id);
    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    // Find the faculty profile for this user
    const facultyProfile = await Faculty.findOne({ user: req.user._id });
    if (!facultyProfile) {
      return res.status(404).json({ message: 'Faculty profile not found' });
    }

    // Verify the course is assigned to this faculty
    const course = await Course.findOne({
      _id: attendance.course,
      faculty: facultyProfile._id,
      isActive: true
    });

    if (!course) {
      return res.status(403).json({ message: 'You are not authorized to update attendance for this course' });
    }

    attendance = await Attendance.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('student', 'name studentId')
     .populate('course', 'name code')
     .populate('markedBy', 'name');

    res.json({
      success: true,
      data: attendance
    });
  } catch (error) {
    console.error('Update attendance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get attendance records for faculty's courses
router.get('/attendance', async (req, res) => {
  try {
    const { courseId, studentId, date, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    // Find the faculty profile for this user
    const facultyProfile = await Faculty.findOne({ user: req.user._id });
    if (!facultyProfile) {
      return res.status(404).json({ message: 'Faculty profile not found' });
    }

    // First get courses assigned to this faculty
    const facultyCourses = await Course.find({ faculty: facultyProfile._id, isActive: true }).select('_id');
    const courseIds = facultyCourses.map(c => c._id);

    let filter = { course: { $in: courseIds } };
    if (studentId) filter.student = studentId;
    if (courseId) filter.course = courseId;
    if (date) filter.date = new Date(date);

    const attendance = await Attendance.find(filter)
      .populate('student', 'name studentId')
      .populate('course', 'name code')
      .populate('markedBy', 'name')
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Attendance.countDocuments(filter);

    res.json({
      success: true,
      count: attendance.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: attendance
    });
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get attendance summary for a course
router.get('/courses/:courseId/attendance-summary', async (req, res) => {
  try {
    // Find the faculty profile for this user
    const facultyProfile = await Faculty.findOne({ user: req.user._id });
    if (!facultyProfile) {
      return res.status(404).json({ message: 'Faculty profile not found' });
    }

    const course = await Course.findOne({
      _id: req.params.courseId,
      faculty: facultyProfile._id,
      isActive: true
    });

    if (!course) {
      return res.status(404).json({ message: 'Course not found or not assigned to you' });
    }

    const attendanceSummary = await Attendance.aggregate([
      { $match: { course: course._id } },
      {
        $group: {
          _id: '$student',
          totalClasses: { $sum: 1 },
          presentCount: {
            $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] }
          },
          absentCount: {
            $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] }
          },
          lateCount: {
            $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] }
          }
        }
      },
      {
        $lookup: {
          from: 'students',
          localField: '_id',
          foreignField: '_id',
          as: 'student'
        }
      },
      { $unwind: '$student' },
      {
        $project: {
          studentId: '$student.studentId',
          name: '$student.user.name',
          totalClasses: 1,
          presentCount: 1,
          absentCount: 1,
          lateCount: 1,
          attendancePercentage: {
            $multiply: [
              { $divide: ['$presentCount', '$totalClasses'] },
              100
            ]
          }
        }
      },
      { $sort: { attendancePercentage: -1 } }
    ]);

    res.json({
      success: true,
      course: course.name,
      count: attendanceSummary.length,
      data: attendanceSummary
    });
  } catch (error) {
    console.error('Get attendance summary error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Dashboard statistics for faculty
router.get('/dashboard/stats', async (req, res) => {
  try {
    // Find the faculty profile for this user
    const facultyProfile = await Faculty.findOne({ user: req.user._id });
    if (!facultyProfile) {
      return res.status(404).json({ message: 'Faculty profile not found' });
    }

    const facultyCourses = await Course.find({ faculty: facultyProfile._id, isActive: true });

    const totalCourses = facultyCourses.length;
    const totalStudents = await Student.countDocuments({
      department: { $in: facultyCourses.map(c => c.department) },
      status: 'Active'
    });

    const totalGradesAssigned = await Grade.countDocuments({
      course: { $in: facultyCourses.map(c => c._id) },
      gradedBy: req.user._id
    });

    const avgAttendance = await Attendance.aggregate([
      { $match: { course: { $in: facultyCourses.map(c => c._id) } } },
      {
        $group: {
          _id: null,
          totalRecords: { $sum: 1 },
          presentCount: {
            $sum: { $cond: [{ $eq: ['$status', 'present'] }, 1, 0] }
          }
        }
      },
      {
        $project: {
          averageAttendance: {
            $multiply: [
              { $divide: ['$presentCount', '$totalRecords'] },
              100
            ]
          }
        }
      }
    ]);

    const averageAttendance = avgAttendance.length > 0 ? avgAttendance[0].averageAttendance : 0;

    res.json({
      success: true,
      data: {
        totalCourses,
        totalStudents,
        totalGradesAssigned,
        averageAttendance: Math.round(averageAttendance * 100) / 100
      }
    });
  } catch (error) {
    console.error('Faculty dashboard stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
