const mongoose = require('mongoose');
const User = require('./models/User');
const Faculty = require('./models/Faculty');

mongoose.connect('mongodb://localhost:27017/campus_erp');

async function addTestFaculty() {
  try {
    console.log('🌱 Adding test faculty user...');

    const facultyData = {
      name: 'Test Faculty',
      email: 'faculty@college.edu',
      password: 'faculty123', // Password for test faculty
      role: 'faculty',
      isActive: true,
      emailVerified: true
    };

    let testUser = await User.findOne({ email: facultyData.email });
    if (!testUser) {
      testUser = new User(facultyData);
      await testUser.save();
      console.log('✅ Test faculty user created:', testUser.email);
    } else {
      console.log('ℹ️ Test faculty user already exists:', testUser.email);
    }

    let testFacultyProfile = await Faculty.findOne({ user: testUser._id });
    if (!testFacultyProfile) {
      testFacultyProfile = new Faculty({
        user: testUser._id,
        facultyId: 'FAC1001',
        department: 'Computer Science',
        designation: 'Assistant Professor',
        experience: 5,
        contactNumber: '9876543210',
        officeRoom: 'CS-301',
        bio: 'Test faculty member for development and testing.',
        gender: 'Male',
        dateOfBirth: new Date('1980-01-01'),
        specialization: 'Software Engineering',
        qualification: 'PhD',
        joiningDate: new Date('2015-08-01')
      });
      await testFacultyProfile.save();
      console.log('✅ Test faculty profile created for:', testUser.email);
    } else {
      console.log('ℹ️ Test faculty profile already exists for:', testUser.email);
    }

    console.log('\n🎉 Test faculty user setup complete!');

  } catch (error) {
    console.error('❌ Error adding test faculty:', error.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed.');
    process.exit(0);
  }
}

addTestFaculty();
