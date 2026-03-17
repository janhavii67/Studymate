require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcrypt');
const User     = require('./models/User');

async function createAdmin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected...');

    const adminEmail    = 'admin@studymate.test';
    const adminPassword = 'admin@123';

    // Delete existing account with this email (if any)
    await User.deleteOne({ email: adminEmail });
    console.log('Old admin account removed (if existed)...');

    // Hash the password
    const salt           = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    // Create fresh admin account
    const admin = new User({
      name:     'Admin',
      email:    adminEmail,
      password: hashedPassword,
      role:     'admin',
      status:   'active',
    });

    await admin.save();
    console.log('✅ Admin account created successfully!');
    console.log('   Email    :', adminEmail);
    console.log('   Password :', adminPassword);
    console.log('   Role     : admin');

  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    mongoose.disconnect();
    process.exit(0);
  }
}

createAdmin();