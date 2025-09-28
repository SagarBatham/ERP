const express = require('express');
const { body, validationResult } = require('express-validator');
const Course = require('../models/Course');
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Grade = require('../models/Grade');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const User = require('../models/User');

const router = express.Router();

// All routes require authentication
router.use(protect);

// Course enrollment validation
const enrollmentValidation = [
  body('courseId').isMongoId().withMessage('Valid course ID is required')
];

// Get student profile (own profile only)
router.get('/profile', async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id })
      .populate('user', 'name email avatar')
      .populate('courses', 'name code credits department semester');
    
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    res.json({
      success: true,
      data: student
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Upload/Update profile avatar
router.post('/profile/avatar', upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const avatarPath = `/uploads/${req.file.filename}`;
    const avatarUrl = `${req.protocol}://${req.get('host')}${avatarPath}`;
    await User.findByIdAndUpdate(req.user._id, { avatar: avatarUrl }, { new: true });
    res.json({ success: true, avatar: avatarUrl });
  } catch (error) {
    console.error('Avatar upload error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update student profile (limited fields)
router.put('/profile', async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    // Only allow updating certain fields
    const allowedUpdates = [
      'contactNumber', 'address', 'guardian.contactNumber', 'guardian.email'
    ];
    
    const updates = {};
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const updatedStudent = await Student.findByIdAndUpdate(
      student._id,
      updates,
      { new: true, runValidators: true }
    ).populate('user', 'name email avatar');

    res.json({
      success: true,
      data: updatedStudent
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get available courses for enrollment
router.get('/courses/available', async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    const courses = await Course.find({
      department: student.department,
      semester: student.semester,
      isActive: true,
      $expr: { $lt: ['$enrolled', '$capacity'] } // Available seats
    }).populate('faculty', 'name email designation');

    res.json({
      success: true,
      count: courses.length,
      data: courses
    });
  } catch (error) {
    console.error('Get available courses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get enrolled courses
router.get('/courses/enrolled', async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id })
      .populate({
        path: 'courses',
        populate: {
          path: 'faculty',
          select: 'name email designation'
        }
      });
    
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    res.json({
      success: true,
      count: student.courses?.length || 0,
      data: student.courses || []
    });
  } catch (error) {
    console.error('Get enrolled courses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Enroll in a course
router.post('/courses/:courseId/enroll', enrollmentValidation, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const courseId = req.params.courseId;
    const student = await Student.findOne({ user: req.user._id });
    
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if course is available for the student's department and semester
    if (course.department !== student.department || course.semester !== student.semester) {
      return res.status(400).json({ 
        message: 'Course not available for your department and semester' 
      });
    }

    // Check if already enrolled
    if (student.courses && student.courses.includes(courseId)) {
      return res.status(400).json({ message: 'Already enrolled in this course' });
    }

    // Check if course has available capacity
    if (course.enrolled >= course.capacity) {
      return res.status(400).json({ message: 'Course is at full capacity' });
    }

    // Add course to student's courses
    student.courses = student.courses || [];
    student.courses.push(courseId);
    await student.save();

    // Update course enrollment count
    await course.enrollStudent();

    res.json({
      success: true,
      message: 'Successfully enrolled in course'
    });
  } catch (error) {
    console.error('Course enrollment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Unenroll from a course (within allowed timeframe)
router.delete('/courses/:courseId/unenroll', async (req, res) => {
  try {
    const courseId = req.params.courseId;
    const student = await Student.findOne({ user: req.user._id });
    
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if student is enrolled in the course
    if (!student.courses || !student.courses.includes(courseId)) {
      return res.status(400).json({ message: 'Not enrolled in this course' });
    }

    // Remove course from student's courses
    student.courses = student.courses.filter(course => !course.equals(courseId));
    await student.save();

    // Update course enrollment count
    await course.unenrollStudent();

    res.json({
      success: true,
      message: 'Successfully unenrolled from course'
    });
  } catch (error) {
    console.error('Course unenrollment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get student's attendance
router.get('/attendance', async (req, res) => {
  try {
    const { course, startDate, endDate, status } = req.query;
    const student = await Student.findOne({ user: req.user._id });
    
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    let filter = { student: student._id };
    
    if (course) filter.course = course;
    if (status) filter.status = status;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const attendance = await Attendance.find(filter)
      .populate('course', 'name code')
      .populate('recordedBy', 'name')
      .sort({ date: -1 });

    // Calculate attendance statistics
    const stats = await Attendance.getAttendancePercentage(student._id, course);

    res.json({
      success: true,
      count: attendance.length,
      statistics: stats,
      data: attendance
    });
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get student's grades
router.get('/grades', async (req, res) => {
  try {
    const { course, semester, assessmentType } = req.query;
    const student = await Student.findOne({ user: req.user._id });
    
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    let filter = { 
      student: student._id, 
      isPublished: true 
    };
    
    if (course) filter.course = course;
    if (semester) filter.semester = semester;
    if (assessmentType) filter.assessmentType = assessmentType;

    const grades = await Grade.find(filter)
      .populate('course', 'name code credits')
      .populate('gradedBy', 'name')
      .sort({ createdAt: -1 });

    // Calculate CGPA
    const cgpaData = await Grade.calculateCGPA(student._id);

    res.json({
      success: true,
      count: grades.length,
      statistics: {
        cgpa: cgpaData.cgpa ? parseFloat(cgpaData.cgpa.toFixed(2)) : 0,
        totalCredits: cgpaData.totalCredits || 0
      },
      data: grades
    });
  } catch (error) {
    console.error('Get grades error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get semester-wise SGPA
router.get('/sgpa/:semester', async (req, res) => {
  try {
    const { semester } = req.params;
    const { academicYear } = req.query;
    const student = await Student.findOne({ user: req.user._id });
    
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    // Use current academic year if not provided
    let year = academicYear;
    if (!year) {
      const currentDate = new Date();
      const currentYear = currentDate.getFullYear();
      const currentMonth = currentDate.getMonth();
      year = currentMonth >= 6 ? `${currentYear}-${currentYear + 1}` : `${currentYear - 1}-${currentYear}`;
    }

    const sgpaData = await Grade.calculateSGPA(student._id, parseInt(semester), year);

    res.json({
      success: true,
      data: {
        semester: parseInt(semester),
        academicYear: year,
        sgpa: sgpaData.sgpa ? parseFloat(sgpaData.sgpa.toFixed(2)) : 0,
        totalCredits: sgpaData.totalCredits || 0
      }
    });
  } catch (error) {
    console.error('Get SGPA error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get academic summary
router.get('/academic-summary', async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id })
      .populate('courses', 'name code credits');
    
    if (!student) {
      return res.status(404).json({ message: 'Student profile not found' });
    }

    // Get CGPA
    const cgpaData = await Grade.calculateCGPA(student._id);
    
    // Get attendance percentage
    const attendanceData = await Attendance.getAttendancePercentage(student._id);
    
    // Get total courses enrolled
    const totalCourses = student.courses?.length || 0;
    
    // Get total credits
    const totalCredits = student.courses?.reduce((sum, course) => sum + (course.credits || 0), 0) || 0;

    res.json({
      success: true,
      data: {
        student: {
          name: student.user?.name,
          studentId: student.studentId,
          department: student.department,
          program: student.program,
          semester: student.semester,
          batch: student.batch,
          status: student.status
        },
        academics: {
          cgpa: cgpaData.cgpa ? parseFloat(cgpaData.cgpa.toFixed(2)) : 0,
          totalCredits: totalCredits,
          coursesEnrolled: totalCourses,
          attendancePercentage: parseFloat(attendanceData.percentage || 0)
        }
      }
    });
  } catch (error) {
    console.error('Get academic summary error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;