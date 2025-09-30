const mongoose = require('mongoose');
const User = require('./models/User');
const Student = require('./models/Student');

mongoose.connect('mongodb://localhost:27017/ManageErp');

async function addTestStudents() {
  try {
    console.log('🌱 Adding 10 test students for attendance marking...');

    // Test students data
    const testStudents = [
      { name: 'Amit Sharma', studentId: 'CS2021002', email: 'amit.sharma@student.edu', gender: 'Male', dob: '2003-01-10' },
      { name: 'Priya Patel', studentId: 'CS2021003', email: 'priya.patel@student.edu', gender: 'Female', dob: '2003-02-15' },
      { name: 'Rohit Singh', studentId: 'CS2021004', email: 'rohit.singh@student.edu', gender: 'Male', dob: '2003-03-20' },
      { name: 'Sneha Gupta', studentId: 'CS2021005', email: 'sneha.gupta@student.edu', gender: 'Female', dob: '2003-04-25' },
      { name: 'Vikram Rao', studentId: 'CS2021006', email: 'vikram.rao@student.edu', gender: 'Male', dob: '2003-05-30' },
      { name: 'Kavita Jain', studentId: 'CS2021007', email: 'kavita.jain@student.edu', gender: 'Female', dob: '2003-06-05' },
      { name: 'Arjun Kumar', studentId: 'CS2021008', email: 'arjun.kumar@student.edu', gender: 'Male', dob: '2003-07-10' },
      { name: 'Meera Reddy', studentId: 'CS2021009', email: 'meera.reddy@student.edu', gender: 'Female', dob: '2003-08-15' },
      { name: 'Sandeep Verma', studentId: 'CS2021010', email: 'sandeep.verma@student.edu', gender: 'Male', dob: '2003-09-20' },
      { name: 'Anjali Tiwari', studentId: 'CS2021011', email: 'anjali.tiwari@student.edu', gender: 'Female', dob: '2003-10-25' }
    ];

    for (const studentData of testStudents) {
      // Create User for each test student
      let testUser = await User.findOne({ email: studentData.email });
      if (!testUser) {
        testUser = new User({
          name: studentData.name,
          email: studentData.email,
          password: 'student123', // Same password for all test students
          role: 'student',
          isActive: true,
          emailVerified: true
        });
        await testUser.save();
        console.log('✅ Test user created:', testUser.email);
      }

      // Create Student Profile
      let testStudentProfile = await Student.findOne({ user: testUser._id });
      if (!testStudentProfile) {
        testStudentProfile = new Student({
          user: testUser._id,
          studentId: studentData.studentId,
          department: 'Computer Science & Engineering',
          program: 'B.Tech',
          semester: 6,
          batch: '2021-2025',
          dateOfBirth: new Date(studentData.dob),
          gender: studentData.gender,
          contactNumber: '9876543210',
          address: {
            street: 'Student Hostel Block A',
            city: 'Mumbai',
            state: 'Maharashtra',
            zipCode: '400003',
            country: 'India'
          },
          guardian: {
            name: 'Parent Name',
            relationship: 'Father',
            contactNumber: '9876543210',
            email: 'parent@example.com'
          },
          enrollmentDate: new Date('2021-07-01'),
          status: 'Active',
          currentCGPA: 7.5,
          totalCredits: 120
        });
        await testStudentProfile.save();
        console.log('✅ Test student profile created:', testStudentProfile.studentId);
      }
    }

    console.log('\n🎉 All 10 test students added successfully!');

  } catch (error) {
    console.error('❌ Error adding test students:', error.message);
    process.exit(1);
  } finally {
    // Close connection
    await mongoose.connection.close();
    console.log('🔌 Database connection closed.');
    process.exit(0);
  }
}

// Run the script
addTestStudents();
