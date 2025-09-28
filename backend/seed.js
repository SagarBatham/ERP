const mongoose = require('mongoose');
const User = require('./models/User');
const Student = require('./models/Student');

mongoose.connect('mongodb://localhost:27017/ManageErp');

async function seedSampleUser() {
  try {
    // Check if user already exists
    let savedUser = await User.findOne({ email: 'amit@gmail.com' });
    if (!savedUser) {
      // Create new User
      savedUser = new User({
        name: 'Amit Sharma',
        email: 'amit@gmail.com',
        password: 'password123', // Will be hashed automatically
        role: 'student',
        isActive: true,
        emailVerified: true
      });

      await savedUser.save();
      console.log('✅ New user created:', savedUser.email);
    } else {
      // Update existing user password to trigger hashing
      savedUser.password = 'password123';
      savedUser.markModified('password');
      await savedUser.save();
      console.log('✅ Existing user password updated:', savedUser.email);
    }

    // Check if studentId already exists
    let studentId = 'STU001';
    let existingStudent = await Student.findOne({ studentId });
    if (existingStudent) {
      studentId = 'STU002';
      existingStudent = await Student.findOne({ studentId });
      if (existingStudent) {
        console.log('❌ Both sample student IDs exist. Skipping student insertion.');
        console.log('🎉 Sample Indian user added successfully!');
        console.log('Login details:');
        console.log('- Email:', savedUser.email);
        console.log('- Password: password123');
        console.log('- Student ID: Use existing');
      } else {
        // Create linked Student with new ID
        const newStudent = new Student({
          user: savedUser._id,
          studentId: studentId,
          department: 'Computer Science',
          program: 'B.Tech',
          semester: 1,
          batch: '2023-2027',
          dateOfBirth: new Date('2003-05-15'),
          gender: 'Male',
          contactNumber: '9876543210',
          address: {
            street: '123 Main St',
            city: 'Mumbai',
            state: 'Maharashtra',
            zipCode: '400001',
            country: 'India'
          },
          guardian: {
            name: 'Rajesh Sharma',
            relationship: 'Father',
            contactNumber: '9876543211',
            email: 'rajesh.sharma@example.com'
          },
          enrollmentDate: new Date('2023-07-01'),
          status: 'Active',
          currentCGPA: 8.5,
          totalCredits: 20
        });

        const savedStudent = await newStudent.save();
        console.log('✅ Student created:', savedStudent.studentId);

        console.log('🎉 Sample Indian user and student profile added successfully!');
        console.log('Login details:');
        console.log('- Email:', savedUser.email);
        console.log('- Password: password123');
        console.log('- Student ID:', studentId);
      }
    } else {
      // Create linked Student
      const newStudent = new Student({
        user: savedUser._id,
        studentId: studentId,
        department: 'Computer Science',
        program: 'B.Tech',
        semester: 1,
        batch: '2023-2027',
        dateOfBirth: new Date('2003-05-15'),
        gender: 'Male',
        contactNumber: '9876543210',
        address: {
          street: '123 Main St',
          city: 'Mumbai',
          state: 'Maharashtra',
          zipCode: '400001',
          country: 'India'
        },
        guardian: {
          name: 'Rajesh Sharma',
          relationship: 'Father',
          contactNumber: '9876543211',
          email: 'rajesh.sharma@example.com'
        },
        enrollmentDate: new Date('2023-07-01'),
        status: 'Active',
        currentCGPA: 8.5,
        totalCredits: 20
      });

      const savedStudent = await newStudent.save();
      console.log('✅ Student created:', savedStudent.studentId);

      console.log('🎉 Sample Indian user and student profile added successfully!');
      console.log('Login details:');
      console.log('- Email:', savedUser.email);
      console.log('- Password: password123');
      console.log('- Student ID:', studentId);
    }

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
seedSampleUser();
