const express = require('express');
const {
  getStudents,
  getStudent,
  updateStudent,
  deleteStudent,
  getStudentAttendance,
  getStudentGrades
} = require('../controllers/studentController.js');
const { protect, authorize } = require('../middleware/auth.js'); // Fixed import

const router = express.Router();

// All routes are protected
router.use(protect);

// Admin and faculty can access all students
router.get('/', authorize('admin', 'faculty'), getStudents);

// Students can only access their own profile
router.get('/:id', (req, res, next) => {
  if (req.user.role === 'student' && req.params.id !== req.user.id) {
    return res.status(403).json({ message: 'Not authorized to access this student' });
  }
  next();
}, getStudent);

// Only admin can update/delete students
router.put('/:id', authorize('admin'), updateStudent);
router.delete('/:id', authorize('admin'), deleteStudent);

// Attendance and grades routes
router.get('/:id/attendance', (req, res, next) => {
  if (req.user.role === 'student' && req.params.id !== req.user.id) {
    return res.status(403).json({ message: 'Not authorized to access this attendance' });
  }
  next();
}, getStudentAttendance);

router.get('/:id/grades', (req, res, next) => {
  if (req.user.role === 'student' && req.params.id !== req.user.id) {
    return res.status(403).json({ message: 'Not authorized to access these grades' });
  }
  next();
}, getStudentGrades);

module.exports = router;