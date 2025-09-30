const mongoose = require('mongoose');
const User = require('./models/User');
const Faculty = require('./models/Faculty');
const Course = require('./models/Course');

mongoose.connect('mongodb://localhost:27017/ManageErp');

async function addTestData() {
  try {
    console.log('🌱 Adding test faculty and courses...');

    // Create test faculty user
    let facultyUser = await User.findOne({ email: 'faculty@test.edu' });
    if (!facultyUser) {
      facultyUser = new User({
        name: 'Dr. Rajesh Kumar',
        email: 'faculty@test.edu',
        password: 'faculty123',
        role: 'faculty',
        isActive: true,
        emailVerified: true
      });
      await facultyUser.save();
      console.log('✅ Test faculty user created:', facultyUser.email);
    }

    // Create faculty profile
    let facultyProfile = await Faculty.findOne({ user: facultyUser._id });
    if (!facultyProfile) {
      facultyProfile = new Faculty({
        user: facultyUser._id,
        facultyId: 'FAC0001',
        department: 'Computer Science',
        designation: 'Associate Professor',
        qualification: 'Ph.D. in Computer Science',
        specialization: 'Database Systems, Software Engineering',
        dateOfBirth: new Date('1980-01-01'),
        gender: 'Male',
        contactNumber: '9876543210',
        officeLocation: 'CS Block, Room 201',
        joiningDate: new Date('2014-07-01'),
        experience: { totalYears: 10 },
        status: 'Active'
      });
      await facultyProfile.save();
      console.log('✅ Test faculty profile created:', facultyProfile.facultyId);
    }

    // Create test courses
    const testCourses = [
      {
        code: 'CS301',
        name: 'Database Management Systems',
        department: 'Computer Science',
        program: 'B.Tech',
        semester: 5,
        credits: 4,
        description: 'Comprehensive study of database design, SQL, and management systems',
        faculty: facultyProfile._id,
        academicYear: '2023-2024',
        courseType: 'Core',
        isActive: true
      },
      {
        code: 'CS302',
        name: 'Software Engineering',
        department: 'Computer Science',
        program: 'B.Tech',
        semester: 5,
        credits: 3,
        description: 'Software development lifecycle, methodologies, and project management',
        faculty: facultyProfile._id,
        academicYear: '2023-2024',
        courseType: 'Core',
        isActive: true
      },
      {
        code: 'CS201',
        name: 'Data Structures',
        department: 'Computer Science',
        program: 'B.Tech',
        semester: 3,
        credits: 4,
        description: 'Fundamental data structures and algorithms',
        faculty: facultyProfile._id,
        academicYear: '2023-2024',
        courseType: 'Core',
        isActive: true
      }
    ];

    for (const courseData of testCourses) {
      let course = await Course.findOne({ code: courseData.code });
      if (!course) {
        course = new Course(courseData);
        await course.save();
        console.log('✅ Test course created:', course.code, '-', course.name);
      }
    }

    console.log('\n🎉 Test data added successfully!');
    console.log('Faculty login: faculty@test.edu / faculty123');

  } catch (error) {
    console.error('❌ Error adding test data:', error.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed.');
    process.exit(0);
  }
}

// Run the script
addTestData();
