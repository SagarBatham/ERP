const mongoose = require('mongoose');
const User = require('./models/User');

mongoose.connect('mongodb://localhost:27017/ManageErp');

async function queryUsers() {
  try {
    const users = await User.find({}).select('email password role');
    console.log('All users:');
    users.forEach(user => {
      console.log(`Email: ${user.email}, Role: ${user.role}`);
    });

    const amit = await User.findOne({ email: 'amit@gmail.com' }).select('email password role');
    if (amit) {
      console.log('\nAmit user found:');
      console.log(`Email: ${amit.email}, Role: ${amit.role}`);
      // Note: password is hashed, can't print
    } else {
      console.log('\nNo user with amit@gmail.com');
    }

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error);
    await mongoose.connection.close();
  }
}

queryUsers();
