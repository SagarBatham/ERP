const mongoose = require('mongoose');
const User = require('./models/User');
const Student = require('./models/Student');
const Faculty = require('./models/Faculty');

mongoose.connect('mongodb://localhost:27017/ManageErp');

async function seedSampleUsers() {
  try {
    console.log('🌱 Starting to seed sample users...');

    // Create Admin User
    let adminUser = await User.findOne({ email: 'admin@college.edu' });
    if (!adminUser) {
      adminUser = new User({
        name: 'Admin User',
        email: 'admin@college.edu',
        password: 'admin123',
        role: 'admin',
        isActive: true,
        emailVerified: true
      });
      await adminUser.save();
      console.log('✅ Admin user created:', adminUser.email);
    } else {
      adminUser.password = 'admin123';
      adminUser.markModified('password');
      await adminUser.save();
      console.log('✅ Admin user password updated:', adminUser.email);
    }

    // Create Faculty User
    let facultyUser = await User.findOne({ email: 'faculty@college.edu' });
    if (!facultyUser) {
      facultyUser = new User({
        name: 'Dr. Priya Singh',
        email: 'faculty@college.edu',
        password: 'faculty123',
        role: 'faculty',
        isActive: true,
        emailVerified: true
      });
      await facultyUser.save();
      console.log('✅ Faculty user created:', facultyUser.email);
    } else {
      facultyUser.password = 'faculty123';
      facultyUser.markModified('password');
      await facultyUser.save();
      console.log('✅ Faculty user password updated:', facultyUser.email);
    }

    // Create Faculty Profile
    let facultyProfile = await Faculty.findOne({ user: facultyUser._id });
    if (!facultyProfile) {
      facultyProfile = new Faculty({
        user: facultyUser._id,
        facultyId: 'FAC1234',
        gender: 'Female',
        dateOfBirth: new Date('1985-03-20'),
        department: 'Computer Science',
        designation: 'Assistant Professor',
        qualification: 'Ph.D. in Computer Science',
        experience: 8,
        specialization: 'Data Structures, Algorithms',
        dateOfJoining: new Date('2018-07-01'),
        contactNumber: '9876543212',
        address: {
          street: '456 Faculty Quarters',
          city: 'Mumbai',
          state: 'Maharashtra',
          zipCode: '400002',
          country: 'India'
        },
        status: 'Active'
      });
      await facultyProfile.save();
      console.log('✅ Faculty profile created:', facultyProfile.facultyId);
    }

    // Create Student User
    let studentUser = await User.findOne({ email: 'student@college.edu' });
    if (!studentUser) {
      studentUser = new User({
        name: 'Rahul Kumar',
        email: 'student@college.edu',
        password: 'student123',
        role: 'student',
        isActive: true,
        emailVerified: true
      });
      await studentUser.save();
      console.log('✅ Student user created:', studentUser.email);
    } else {
      studentUser.password = 'student123';
      studentUser.markModified('password');
      await studentUser.save();
      console.log('✅ Student user password updated:', studentUser.email);
    }

    // Create Student Profile
    let studentProfile = await Student.findOne({ user: studentUser._id });
    if (!studentProfile) {
      studentProfile = new Student({
        user: studentUser._id,
        studentId: 'CS2021001',
        department: 'Computer Science & Engineering',
        program: 'B.Tech',
        semester: 6,
        batch: '2021-2025',
        dateOfBirth: new Date('2003-05-15'),
        gender: 'Male',
        contactNumber: '9876543213',
        address: {
          street: '789 Student Hostel',
          city: 'Mumbai',
          state: 'Maharashtra',
          zipCode: '400003',
          country: 'India'
        },
        guardian: {
          name: 'Suresh Kumar',
          relationship: 'Father',
          contactNumber: '9876543214',
          email: 'suresh.kumar@example.com'
        },
        enrollmentDate: new Date('2021-07-01'),
        status: 'Active',
        currentCGPA: 8.2,
        totalCredits: 120
      });
      await studentProfile.save();
      console.log('✅ Student profile created:', studentProfile.studentId);
    }

    console.log('\n🎉 All sample users created successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Admin:');
    console.log('  Email: admin@college.edu');
    console.log('  Password: admin123');
    console.log('Faculty:');
    console.log('  Email: faculty@college.edu');
    console.log('  Password: faculty123');
    console.log('Student:');
    console.log('  Email: student@college.edu');
    console.log('  Password: student123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  } catch (error) {
    console.error('❌ Error seeding data:', error.message);
    process.exit(1);
  } finally {
    // Close connection
    await mongoose.connection.close();
    console.log('🔌 Database connection closed.');
    process.exit(0);
  }
}

// Run the seeder
seedSampleUsers();
