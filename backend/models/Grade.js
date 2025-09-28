const mongoose = require('mongoose');

const gradeSchema = new mongoose.Schema({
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
  semester: {
    type: Number,
    required: [true, 'Semester is required'],
    min: [1, 'Semester must be at least 1'],
    max: [8, 'Semester cannot exceed 8']
  },
  academicYear: {
    type: String,
    required: [true, 'Academic year is required'],
    match: [/^\d{4}-\d{4}$/, 'Academic year must be in format: 2023-2024']
  },
  assessmentType: {
    type: String,
    enum: {
      values: ['Assignment', 'Quiz', 'Midterm', 'Final', 'Project', 'Lab', 'Presentation'],
      message: 'Please select a valid assessment type'
    },
    required: [true, 'Assessment type is required']
  },
  assessmentName: {
    type: String,
    required: [true, 'Assessment name is required'],
    trim: true,
    maxlength: [100, 'Assessment name cannot exceed 100 characters']
  },
  maximumMarks: {
    type: Number,
    required: [true, 'Maximum marks are required'],
    min: [1, 'Maximum marks must be at least 1'],
    max: [1000, 'Maximum marks cannot exceed 1000']
  },
  obtainedMarks: {
    type: Number,
    required: [true, 'Obtained marks are required'],
    min: [0, 'Obtained marks cannot be negative'],
    validate: {
      validator: function(value) {
        return value <= this.maximumMarks;
      },
      message: 'Obtained marks cannot exceed maximum marks'
    }
  },
  percentage: {
    type: Number,
    required: true,
    min: [0, 'Percentage cannot be negative'],
    max: [100, 'Percentage cannot exceed 100']
  },
  grade: {
    type: String,
    enum: {
      values: ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F', 'I', 'W'],
      message: 'Please select a valid grade'
    },
    required: [true, 'Grade is required']
  },
  gradePoints: {
    type: Number,
    min: [0, 'Grade points cannot be negative'],
    max: [10, 'Grade points cannot exceed 10']
  },
  gradedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Faculty',
    required: [true, 'Faculty who graded is required']
  },
  feedback: {
    type: String,
    trim: true,
    maxlength: [500, 'Feedback cannot exceed 500 characters']
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  submissionDate: {
    type: Date
  },
  gradedDate: {
    type: Date,
    default: Date.now
  },
  publishedDate: {
    type: Date
  },
  weightage: {
    type: Number,
    min: [0, 'Weightage cannot be negative'],
    max: [100, 'Weightage cannot exceed 100'],
    default: 100
  },
  isExtraCredit: {
    type: Boolean,
    default: false
  },
  attemptNumber: {
    type: Number,
    min: [1, 'Attempt number must be at least 1'],
    default: 1
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate grades for same assessment
gradeSchema.index({ 
  student: 1, 
  course: 1, 
  assessmentType: 1, 
  assessmentName: 1,
  attemptNumber: 1 
}, { unique: true });

// Additional indexes for better query performance
gradeSchema.index({ student: 1, semester: 1 });
gradeSchema.index({ course: 1, assessmentType: 1 });
gradeSchema.index({ gradedBy: 1, gradedDate: -1 });
gradeSchema.index({ isPublished: 1 });
gradeSchema.index({ grade: 1 });

// Pre-save middleware to calculate percentage and grade points
gradeSchema.pre('save', function(next) {
  // Calculate percentage
  if (this.maximumMarks && this.obtainedMarks >= 0) {
    this.percentage = parseFloat(((this.obtainedMarks / this.maximumMarks) * 100).toFixed(2));
  }
  
  // Calculate grade points based on grade
  const gradePointsMap = {
    'A+': 10, 'A': 9, 'B+': 8, 'B': 7,
    'C+': 6, 'C': 5, 'D': 4, 'F': 0, 'I': 0, 'W': 0
  };
  
  if (this.grade && gradePointsMap.hasOwnProperty(this.grade)) {
    this.gradePoints = gradePointsMap[this.grade];
  }
  
  // Set published date if being published for the first time
  if (this.isPublished && !this.publishedDate) {
    this.publishedDate = new Date();
  }
  
  // Set current academic year if not provided
  if (!this.academicYear) {
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth();
    
    // Academic year starts in July (month index 6)
    if (currentMonth >= 6) {
      this.academicYear = `${currentYear}-${currentYear + 1}`;
    } else {
      this.academicYear = `${currentYear - 1}-${currentYear}`;
    }
  }
  
  next();
});

// Static method to calculate SGPA for a student in a semester
gradeSchema.statics.calculateSGPA = async function(studentId, semester, academicYear) {
  const pipeline = [
    {
      $match: {
        student: mongoose.Types.ObjectId(studentId),
        semester: semester,
        academicYear: academicYear,
        isPublished: true,
        grade: { $nin: ['I', 'W'] } // Exclude Incomplete and Withdrawn
      }
    },
    {
      $lookup: {
        from: 'courses',
        localField: 'course',
        foreignField: '_id',
        as: 'courseDetails'
      }
    },
    {
      $unwind: '$courseDetails'
    },
    {
      $group: {
        _id: null,
        totalCredits: { $sum: '$courseDetails.credits' },
        totalGradePoints: {
          $sum: {
            $multiply: ['$gradePoints', '$courseDetails.credits']
          }
        }
      }
    },
    {
      $project: {
        _id: 0,
        sgpa: {
          $cond: {
            if: { $gt: ['$totalCredits', 0] },
            then: { $divide: ['$totalGradePoints', '$totalCredits'] },
            else: 0
          }
        },
        totalCredits: 1
      }
    }
  ];

  const result = await this.aggregate(pipeline);
  return result[0] || { sgpa: 0, totalCredits: 0 };
};

// Static method to calculate CGPA for a student
gradeSchema.statics.calculateCGPA = async function(studentId) {
  const pipeline = [
    {
      $match: {
        student: mongoose.Types.ObjectId(studentId),
        isPublished: true,
        grade: { $nin: ['I', 'W'] } // Exclude Incomplete and Withdrawn
      }
    },
    {
      $lookup: {
        from: 'courses',
        localField: 'course',
        foreignField: '_id',
        as: 'courseDetails'
      }
    },
    {
      $unwind: '$courseDetails'
    },
    {
      $group: {
        _id: null,
        totalCredits: { $sum: '$courseDetails.credits' },
        totalGradePoints: {
          $sum: {
            $multiply: ['$gradePoints', '$courseDetails.credits']
          }
        }
      }
    },
    {
      $project: {
        _id: 0,
        cgpa: {
          $cond: {
            if: { $gt: ['$totalCredits', 0] },
            then: { $divide: ['$totalGradePoints', '$totalCredits'] },
            else: 0
          }
        },
        totalCredits: 1
      }
    }
  ];

  const result = await this.aggregate(pipeline);
  return result[0] || { cgpa: 0, totalCredits: 0 };
};

// Static method to get grade distribution for a course
gradeSchema.statics.getCourseGradeDistribution = async function(courseId) {
  return await this.aggregate([
    {
      $match: {
        course: mongoose.Types.ObjectId(courseId),
        isPublished: true
      }
    },
    {
      $group: {
        _id: '$grade',
        count: { $sum: 1 }
      }
    },
    {
      $sort: { _id: 1 }
    }
  ]);
};

// Instance method to check if grade can be modified
gradeSchema.methods.canBeModified = function() {
  if (this.isPublished) {
    // Allow modification only within 7 days of publishing
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return this.publishedDate > sevenDaysAgo;
  }
  return true;
};

// Instance method to get letter grade from percentage
gradeSchema.methods.getGradeFromPercentage = function(percentage) {
  if (percentage >= 90) return 'A+';
  if (percentage >= 80) return 'A';
  if (percentage >= 70) return 'B+';
  if (percentage >= 60) return 'B';
  if (percentage >= 50) return 'C+';
  if (percentage >= 40) return 'C';
  if (percentage >= 35) return 'D';
  return 'F';
};

// Virtual for grade status
gradeSchema.virtual('status').get(function() {
  if (!this.isPublished) return 'Draft';
  if (this.grade === 'I') return 'Incomplete';
  if (this.grade === 'W') return 'Withdrawn';
  if (this.grade === 'F') return 'Failed';
  return 'Passed';
});

// Virtual for weighted marks
gradeSchema.virtual('weightedMarks').get(function() {
  return (this.obtainedMarks * this.weightage) / 100;
});

module.exports = mongoose.model('Grade', gradeSchema);