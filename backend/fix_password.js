const mongoose = require('mongoose');
const User = require('./models/User');

mongoose.connect('mongodb://localhost:27017/ManageErp');

async function fixPassword() {
  try {
    const user = await User.findOne({ email: 'amit@gmail.com' });
    if (!user) {
      console.log('User not found');
      return;
    }

    // Set plain password to trigger re-hash
    user.password = 'password123';
    await user.save();

    console.log('Password updated and hashed for amit@gmail.com');
    await mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error);
    await mongoose.connection.close();
  }
}

fixPassword();
