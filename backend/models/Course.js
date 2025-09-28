const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
  day: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    required: true
  },
  startTime: {
    type: String,
    required: [true, 'Start time is required'],
    match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please provide time in HH:MM format']
  },
  endTime: {
    type: String,
    required: [true, 'End time is required'],
    match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please provide time in HH:MM format']
  },
  room: {
    type: String,
    required: [true, 'Room is required'],
    trim: true
  }
});

const courseSchema = new mongoose.Schema({
  code: {
    type: String,
    required: [true, 'Course code is required'],
    unique: true,
    uppercase: true,
    trim: true,
    match: [/^[A-Z]{2,4}[0-9]{3,4}$/, 'Course code must be in format: ABC123 or ABCD1234']
  },
  name: {
    type: String,
    required: [true, 'Course name is required'],
    trim: true,
    maxlength: [200, 'Course name cannot exceed 200 characters']
  },
  credits: {
    type: Number,
    required: [true, 'Credits are required'],
    min: [1, 'Credits must be at least 1'],
    max: [10, 'Credits cannot exceed 10']
  },
  department: {
    type: String,
    required: [true, 'Department is required'],
    trim: true,
    enum: {
      values: [
        'Computer Science', 'Electronics', 'Mechanical', 'Civil', 
        'Electrical', 'Chemical', 'Mathematics', 'Physics', 
        'Chemistry', 'English', 'Management'
      ],
      message: 'Please select a valid department'
    }
  },
  program: {
    type: String,
    required: [true, 'Program is required'],
    trim: true,
    enum: {
      values: ['B.Tech', 'M.Tech', 'BCA', 'MCA', 'MBA', 'B.Sc', 'M.Sc'],
      message: 'Please select a valid program'
    }
  },
  semester: {
    type: Number,
    required: [true, 'Semester is required'],
    min: [1, 'Semester must be at least 1'],
    max: [8, 'Semester cannot exceed 8']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  learningOutcomes: [{
    type: String,
    trim: true,
    maxlength: [500, 'Learning outcome cannot exceed 500 characters']
  }],
  prerequisites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  }],
  faculty: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Faculty'
  },
  capacity: {
    type: Number,
    default: 60,
    min: [1, 'Capacity must be at least 1'],
    max: [200, 'Capacity cannot exceed 200']
  },
  enrolled: {
    type: Number,
    default: 0,
    min: [0, 'Enrolled count cannot be negative']
  },
  schedule: [scheduleSchema],
  isActive: {
    type: Boolean,
    default: true
  },
  academicYear: {
    type: String,
    required: [true, 'Academic year is required'],
    match: [/^\d{4}-\d{4}$/, 'Academic year must be in format: 2023-2024']
  },
  courseType: {
    type: String,
    enum: ['Core', 'Elective', 'Lab', 'Project'],
    required: [true, 'Course type is required']
  },
  gradingScheme: {
    type: String,
    enum: ['Absolute', 'Relative', 'Pass/Fail'],
    default: 'Absolute'
  }
}, {
  timestamps: true
});

// Indexes for better query performance
courseSchema.index({ code: 1 });
courseSchema.index({ department: 1, semester: 1 });
courseSchema.index({ faculty: 1 });
courseSchema.index({ program: 1, semester: 1 });
courseSchema.index({ isActive: 1 });

// Virtual for available seats
courseSchema.virtual('availableSeats').get(function() {
  return Math.max(0, this.capacity - this.enrolled);
});

// Virtual for enrollment percentage
courseSchema.virtual('enrollmentPercentage').get(function() {
  return this.capacity > 0 ? ((this.enrolled / this.capacity) * 100).toFixed(2) : 0;
});

// Virtual for full course name
courseSchema.virtual('fullName').get(function() {
  return `${this.code} - ${this.name}`;
});

// Method to check if course has available seats
courseSchema.methods.hasAvailableSeats = function() {
  return this.enrolled < this.capacity;
};

// Method to enroll a student
courseSchema.methods.enrollStudent = async function() {
  if (!this.hasAvailableSeats()) {
    throw new Error('Course is at full capacity');
  }
  
  this.enrolled += 1;
  return await this.save();
};

// Method to unenroll a student
courseSchema.methods.unenrollStudent = async function() {
  if (this.enrolled <= 0) {
    throw new Error('No students enrolled to remove');
  }
  
  this.enrolled -= 1;
  return await this.save();
};

// Pre-save validation for schedule times
courseSchema.pre('save', function(next) {
  for (let schedule of this.schedule) {
    const start = schedule.startTime.split(':');
    const end = schedule.endTime.split(':');
    const startMinutes = parseInt(start[0]) * 60 + parseInt(start[1]);
    const endMinutes = parseInt(end[0]) * 60 + parseInt(end[1]);
    
    if (startMinutes >= endMinutes) {
      return next(new Error('End time must be after start time'));
    }
  }
  
  // Ensure enrolled doesn't exceed capacity
  if (this.enrolled > this.capacity) {
    return next(new Error('Enrolled students cannot exceed capacity'));
  }
  
  next();
});

// Static method to find courses by department and semester
courseSchema.statics.findByDepartmentAndSemester = function(department, semester) {
  return this.find({ 
    department, 
    semester, 
    isActive: true 
  }).populate('faculty', 'name email');
};

// Static method to get courses with available seats
courseSchema.statics.getAvailableCourses = function(filters = {}) {
  return this.find({
    ...filters,
    isActive: true,
    $expr: { $lt: ['$enrolled', '$capacity'] }
  }).populate('faculty', 'name email');
};

module.exports = mongoose.model('Course', courseSchema);