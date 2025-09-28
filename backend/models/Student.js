const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  studentId: {
    type: String,
    required: [true, 'Student ID is required'],
    unique: true,
    trim: true
  },
  department: {
    type: String,
    required: [true, 'Department is required'],
    trim: true
  },
  program: {
    type: String,
    required: [true, 'Program is required'],
    trim: true
  },
  semester: {
    type: Number,
    required: [true, 'Semester is required'],
    min: [1, 'Semester must be at least 1'],
    max: [8, 'Semester cannot exceed 8']
  },
  batch: {
    type: String,
    required: [true, 'Batch is required'],
    trim: true
  },
  dateOfBirth: {
    type: Date,
    required: [true, 'Date of birth is required'],
    validate: {
      validator: function(value) {
        return value < new Date();
      },
      message: 'Date of birth must be in the past'
    }
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    required: [true, 'Gender is required']
  },
  contactNumber: {
    type: String,
    required: [true, 'Contact number is required'],
    match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit phone number']
  },
  address: {
    street: {
      type: String,
      trim: true
    },
    city: {
      type: String,
      trim: true
    },
    state: {
      type: String,
      trim: true
    },
    zipCode: {
      type: String,
      trim: true,
      match: [/^[0-9]{6}$/, 'Please provide a valid 6-digit zip code']
    },
    country: {
      type: String,
      trim: true,
      default: 'India'
    }
  },
  guardian: {
    name: {
      type: String,
      trim: true
    },
    relationship: {
      type: String,
      enum: ['Father', 'Mother', 'Guardian', 'Other'],
      trim: true
    },
    contactNumber: {
      type: String,
      match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit phone number']
    },
    email: {
      type: String,
      lowercase: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email for guardian'
      ]
    }
  },
  enrollmentDate: {
    type: Date,
    default: Date.now
  },
  expectedGraduationDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'Suspended', 'Graduated', 'Dropped'],
    default: 'Active'
  },
  currentCGPA: {
    type: Number,
    min: 0,
    max: 10,
    default: 0
  },
  totalCredits: {
    type: Number,
    default: 0,
    min: 0
  },
  courses: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  }]
}, {
  timestamps: true
});

// Indexes for better query performance
studentSchema.index({ department: 1, semester: 1 });
studentSchema.index({ batch: 1 });
studentSchema.index({ status: 1 });

// Virtual for age
studentSchema.virtual('age').get(function() {
  if (this.dateOfBirth) {
    const today = new Date();
    const birthDate = new Date(this.dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDifference = today.getMonth() - birthDate.getMonth();
    
    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  }
  return null;
});

// Virtual for full address
studentSchema.virtual('fullAddress').get(function() {
  const addr = this.address;
  if (!addr) return '';
  
  const parts = [addr.street, addr.city, addr.state, addr.zipCode, addr.country].filter(Boolean);
  return parts.join(', ');
});

// Pre-save middleware to calculate expected graduation date
studentSchema.pre('save', function(next) {
  if (this.isNew && !this.expectedGraduationDate) {
    // Assuming 4-year program, calculate expected graduation
    const enrollmentYear = this.enrollmentDate.getFullYear();
    this.expectedGraduationDate = new Date(enrollmentYear + 4, 5, 30); // June 30th
  }
  next();
});

// Method to check if student is eligible for next semester
studentSchema.methods.isEligibleForNextSemester = function() {
  return this.status === 'Active' && this.currentCGPA >= 5.0; // Assuming 5.0 is minimum CGPA
};

// Method to get academic year
studentSchema.methods.getAcademicYear = function() {
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();
  
  // Academic year starts in July (month index 6)
  if (currentMonth >= 6) {
    return `${currentYear}-${currentYear + 1}`;
  } else {
    return `${currentYear - 1}-${currentYear}`;
  }
};

module.exports = mongoose.model('Student', studentSchema);