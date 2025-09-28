const Student = require('../models/Student');
const Course = require('../models/Course');
const Attendance = require('../models/Attendance');
const Grade = require('../models/Grade');
const User = require('../models/User');

// @desc    Get all students
// @route   GET /api/students
// @access  Private (Admin/Faculty)
exports.getStudents = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const students = await Student.find()
      .populate('user', 'name email avatar isActive')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Student.countDocuments();

    res.json({
      success: true,
      count: students.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: students
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single student
// @route   GET /api/students/:id
// @access  Private
exports.getStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('user', 'name email avatar');

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Check if user is authorized to view this student
    if (req.user.role === 'student' && req.user._id.toString() !== student.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this student' });
    }

    res.json({
      success: true,
      data: student
    });
  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update student
// @route   PUT /api/students/:id
// @access  Private (Admin)
exports.updateStudent = async (req, res) => {
  try {
    let student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Remove fields that shouldn't be updated directly
    const { user, ...updateData } = req.body;

    student = await Student.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('user', 'name email avatar');

    res.json({
      success: true,
      data: student
    });
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete student
// @route   DELETE /api/students/:id
// @access  Private (Admin)
exports.deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Also delete the associated user account
    await User.findByIdAndDelete(student.user);
    await Student.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Student deleted successfully'
    });
  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get student attendance
// @route   GET /api/students/:id/attendance
// @access  Private
exports.getStudentAttendance = async (req, res) => {
  try {
    const { semester, course } = req.query;
    let filter = { student: req.params.id };

    if (semester) {
      // Add semester filter if needed (you might need to join with course)
    }

    if (course) {
      filter.course = course;
    }

    const attendance = await Attendance.find(filter)
      .populate('course', 'name code')
      .populate('recordedBy', 'name')
      .sort({ date: -1 });

    // Calculate attendance statistics
    const totalClasses = attendance.length;
    const presentClasses = attendance.filter(a => a.status === 'Present').length;
    const attendancePercentage = totalClasses > 0 ? ((presentClasses / totalClasses) * 100).toFixed(2) : 0;

    res.json({
      success: true,
      count: attendance.length,
      statistics: {
        total: totalClasses,
        present: presentClasses,
        absent: totalClasses - presentClasses,
        percentage: attendancePercentage
      },
      data: attendance
    });
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get student grades
// @route   GET /api/students/:id/grades
// @access  Private
exports.getStudentGrades = async (req, res) => {
  try {
    const { semester, course } = req.query;
    let filter = { student: req.params.id, isPublished: true };

    if (semester) {
      filter.semester = semester;
    }

    if (course) {
      filter.course = course;
    }

    const grades = await Grade.find(filter)
      .populate('course', 'name code credits')
      .populate('gradedBy', 'name')
      .sort({ createdAt: -1 });

    // Calculate GPA if needed
    let gpa = 0;
    let totalCredits = 0;
    const gradePoints = { 'A': 4, 'B': 3, 'C': 2, 'D': 1, 'F': 0 };

    grades.forEach(grade => {
      if (grade.course && grade.course.credits) {
        const points = gradePoints[grade.grade] || 0;
        gpa += points * grade.course.credits;
        totalCredits += grade.course.credits;
      }
    });

    gpa = totalCredits > 0 ? (gpa / totalCredits).toFixed(2) : 0;

    res.json({
      success: true,
      count: grades.length,
      statistics: {
        gpa: parseFloat(gpa),
        totalCredits
      },
      data: grades
    });
  } catch (error) {
    console.error('Get grades error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};