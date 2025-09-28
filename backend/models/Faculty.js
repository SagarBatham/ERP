const mongoose = require('mongoose');

const facultySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User reference is required'],
    unique: true
  },
  facultyId: {
    type: String,
    required: [true, 'Faculty ID is required'],
    unique: true,
    trim: true,
    match: [/^FAC[0-9]{4}$/, 'Faculty ID must be in format: FAC1234']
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
  designation: {
    type: String,
    required: [true, 'Designation is required'],
    trim: true,
    enum: {
      values: [
        'Professor', 'Associate Professor', 'Assistant Professor',
        'Lecturer', 'Senior Lecturer', 'Visiting Faculty'
      ],
      message: 'Please select a valid designation'
    }
  },
  qualification: {
    type: String,
    required: [true, 'Qualification is required'],
    trim: true,
    maxlength: [200, 'Qualification cannot exceed 200 characters']
  },
  specialization: {
    type: String,
    required: [true, 'Specialization is required'],
    trim: true,
    maxlength: [200, 'Specialization cannot exceed 200 characters']
  },
  dateOfBirth: {
    type: Date,
    required: [true, 'Date of birth is required'],
    validate: {
      validator: function(value) {
        const minAge = new Date();
        minAge.setFullYear(minAge.getFullYear() - 65); // Max age 65
        const maxAge = new Date();
        maxAge.setFullYear(maxAge.getFullYear() - 25); // Min age 25
        return value >= minAge && value <= maxAge;
      },
      message: 'Date of birth must represent age between 25 and 65 years'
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
  alternateContactNumber: {
    type: String,
    match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit phone number']
  },
  address: {
    street: {
      type: String,
      trim: true,
      maxlength: [100, 'Street address cannot exceed 100 characters']
    },
    city: {
      type: String,
      trim: true,
      maxlength: [50, 'City cannot exceed 50 characters']
    },
    state: {
      type: String,
      trim: true,
      maxlength: [50, 'State cannot exceed 50 characters']
    },
    zipCode: {
      type: String,
      trim: true,
      match: [/^[0-9]{6}$/, 'Please provide a valid 6-digit zip code']
    },
    country: {
      type: String,
      trim: true,
      default: 'India',
      maxlength: [50, 'Country cannot exceed 50 characters']
    }
  },
  joiningDate: {
    type: Date,
    required: [true, 'Joining date is required'],
    default: Date.now
  },
  experience: {
    totalYears: {
      type: Number,
      min: [0, 'Experience cannot be negative'],
      max: [50, 'Experience cannot exceed 50 years']
    },
    previousInstitutions: [{
      name: {
        type: String,
        trim: true,
        maxlength: [100, 'Institution name cannot exceed 100 characters']
      },
      designation: {
        type: String,
        trim: true,
        maxlength: [100, 'Designation cannot exceed 100 characters']
      },
      duration: {
        type: String,
        trim: true,
        maxlength: [50, 'Duration cannot exceed 50 characters']
      }
    }]
  },
  education: [{
    degree: {
      type: String,
      required: true,
      trim: true,
      maxlength: [100, 'Degree cannot exceed 100 characters']
    },
    institution: {
      type: String,
      required: true,
      trim: true,
      maxlength: [100, 'Institution cannot exceed 100 characters']
    },
    year: {
      type: Number,
      required: true,
      min: [1950, 'Year must be after 1950'],
      max: [new Date().getFullYear(), 'Year cannot be in the future']
    },
    grade: {
      type: String,
      trim: true,
      maxlength: [20, 'Grade cannot exceed 20 characters']
    }
  }],
  publications: [{
    title: {
      type: String,
      trim: true,
      maxlength: [200, 'Publication title cannot exceed 200 characters']
    },
    journal: {
      type: String,
      trim: true,
      maxlength: [100, 'Journal name cannot exceed 100 characters']
    },
    year: {
      type: Number,
      min: [1950, 'Year must be after 1950'],
      max: [new Date().getFullYear(), 'Year cannot be in the future']
    },
    doi: {
      type: String,
      trim: true
    }
  }],
  courses: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  }],
  officeHours: [{
    day: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    },
    startTime: {
      type: String,
      match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please provide time in HH:MM format']
    },
    endTime: {
      type: String,
      match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please provide time in HH:MM format']
    },
    location: {
      type: String,
      trim: true
    }
  }],
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'On Leave', 'Retired'],
    default: 'Active'
  },
  salary: {
    basic: {
      type: Number,
      min: [0, 'Salary cannot be negative']
    },
    allowances: {
      type: Number,
      min: [0, 'Allowances cannot be negative'],
      default: 0
    }
  },
  emergencyContact: {
    name: {
      type: String,
      trim: true,
      maxlength: [100, 'Emergency contact name cannot exceed 100 characters']
    },
    relationship: {
      type: String,
      trim: true,
      maxlength: [50, 'Relationship cannot exceed 50 characters']
    },
    contactNumber: {
      type: String,
      match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit phone number']
    }
  }
}, {
  timestamps: true
});

// Indexes for better query performance
facultySchema.index({ facultyId: 1 });
facultySchema.index({ department: 1 });
facultySchema.index({ designation: 1 });
facultySchema.index({ status: 1 });
facultySchema.index({ joiningDate: -1 });

// Virtual for age
facultySchema.virtual('age').get(function() {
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
facultySchema.virtual('fullAddress').get(function() {
  const addr = this.address;
  if (!addr) return '';
  
  const parts = [addr.street, addr.city, addr.state, addr.zipCode, addr.country].filter(Boolean);
  return parts.join(', ');
});

// Virtual for years of service
facultySchema.virtual('yearsOfService').get(function() {
  if (this.joiningDate) {
    const today = new Date();
    const joining = new Date(this.joiningDate);
    const years = today.getFullYear() - joining.getFullYear();
    const monthDiff = today.getMonth() - joining.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < joining.getDate())) {
      return Math.max(0, years - 1);
    }
    
    return Math.max(0, years);
  }
  return 0;
});

// Virtual for total salary
facultySchema.virtual('totalSalary').get(function() {
  return (this.salary?.basic || 0) + (this.salary?.allowances || 0);
});

// Method to check if faculty is available for course assignment
facultySchema.methods.isAvailableForCourse = function() {
  return this.status === 'Active' && this.courses.length < 6; // Assuming max 6 courses per faculty
};

// Method to add a course
facultySchema.methods.addCourse = function(courseId) {
  if (!this.isAvailableForCourse()) {
    throw new Error('Faculty is not available for more courses');
  }
  
  if (!this.courses.includes(courseId)) {
    this.courses.push(courseId);
  }
  
  return this.save();
};

// Method to remove a course
facultySchema.methods.removeCourse = function(courseId) {
  this.courses = this.courses.filter(course => !course.equals(courseId));
  return this.save();
};

// Static method to find faculty by department
facultySchema.statics.findByDepartment = function(department) {
  return this.find({ 
    department, 
    status: 'Active' 
  }).populate('user', 'name email');
};

// Static method to get available faculty (with less than max courses)
facultySchema.statics.getAvailableFaculty = function() {
  return this.find({
    status: 'Active'
  }).populate('user', 'name email').then(faculties => {
    return faculties.filter(faculty => faculty.isAvailableForCourse());
  });
};

// Pre-save validation
facultySchema.pre('save', function(next) {
  // Validate office hours
  for (let hour of this.officeHours) {
    if (hour.startTime && hour.endTime) {
      const start = hour.startTime.split(':');
      const end = hour.endTime.split(':');
      const startMinutes = parseInt(start[0]) * 60 + parseInt(start[1]);
      const endMinutes = parseInt(end[0]) * 60 + parseInt(end[1]);
      
      if (startMinutes >= endMinutes) {
        return next(new Error('Office hours end time must be after start time'));
      }
    }
  }
  
  next();
});

module.exports = mongoose.model('Faculty', facultySchema);