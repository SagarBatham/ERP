const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

mongoose.connect('mongodb://localhost:27017/ManageErp');

async function verifyPassword() {
  try {
    const user = await User.findOne({ email: 'amit@gmail.com' }).select('+password');
    if (!user) {
      console.log('User not found');
      return;
    }

    const isMatch = await bcrypt.compare('password123', user.password);
    console.log('Password match for amit@gmail.com:', isMatch);
    console.log('Hashed password:', user.password.substring(0, 20) + '...');

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error);
    await mongoose.connection.close();
  }
}

verifyPassword();
