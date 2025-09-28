const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: [true, 'Student reference is required']
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: [true, 'Course reference is required']
  },
  date: {
    type: Date,
    required: [true, 'Attendance date is required'],
    validate: {
      validator: function(value) {
        return value <= new Date();
      },
      message: 'Attendance date cannot be in the future'
    }
  },
  status: {
    type: String,
    enum: {
      values: ['Present', 'Absent', 'Late', 'Excused'],
      message: 'Status must be Present, Absent, Late, or Excused'
    },
    required: [true, 'Attendance status is required']
  },
  recordedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Faculty',
    required: [true, 'Faculty who recorded attendance is required']
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  timeIn: {
    type: Date
  },
  timeOut: {
    type: Date
  },
  isLateEntry: {
    type: Boolean,
    default: false
  },
  minutesLate: {
    type: Number,
    default: 0,
    min: [0, 'Minutes late cannot be negative']
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate attendance records for same student, course, and date
attendanceSchema.index({ student: 1, course: 1, date: 1 }, { unique: true });

// Additional indexes for better query performance
attendanceSchema.index({ student: 1, date: -1 });
attendanceSchema.index({ course: 1, date: -1 });
attendanceSchema.index({ recordedBy: 1, date: -1 });
attendanceSchema.index({ status: 1 });

// Pre-save middleware to handle late attendance logic
attendanceSchema.pre('save', function(next) {
  if (this.status === 'Late') {
    this.isLateEntry = true;
    if (this.timeIn && this.course) {
      // Calculate minutes late (you might need to get course start time)
      // This is a simplified example
      const courseStartTime = new Date(this.date);
      courseStartTime.setHours(9, 0, 0, 0); // Assuming 9 AM start
      
      if (this.timeIn > courseStartTime) {
        this.minutesLate = Math.floor((this.timeIn - courseStartTime) / (1000 * 60));
      }
    }
  }
  next();
});

// Virtual to get attendance percentage for a student
attendanceSchema.statics.getAttendancePercentage = async function(studentId, courseId) {
  const pipeline = [
    {
      $match: {
        student: mongoose.Types.ObjectId(studentId),
        ...(courseId && { course: mongoose.Types.ObjectId(courseId) })
      }
    },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        present: {
          $sum: {
            $cond: [
              { $in: ['$status', ['Present', 'Late']] },
              1,
              0
            ]
          }
        }
      }
    },
    {
      $project: {
        _id: 0,
        total: 1,
        present: 1,
        percentage: {
          $multiply: [
            { $divide: ['$present', '$total'] },
            100
          ]
        }
      }
    }
  ];

  const result = await this.aggregate(pipeline);
  return result[0] || { total: 0, present: 0, percentage: 0 };
};

// Method to check if attendance is marked for today
attendanceSchema.statics.isTodayMarked = async function(studentId, courseId) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const attendance = await this.findOne({
    student: studentId,
    course: courseId,
    date: {
      $gte: today,
      $lt: tomorrow
    }
  });

  return !!attendance;
};

module.exports = mongoose.model('Attendance', attendanceSchema);