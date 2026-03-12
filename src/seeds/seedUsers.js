require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/database');
const User = require('../models/User');

async function createIfNotExists({ name, email, password, role = 'user' }) {
  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`${role === 'admin' ? 'Admin' : 'User'} already exists: ${email}`);
    return existing;
  }

  const user = new User({ name, email, password, role });
  await user.save();

  console.log(`${role === 'admin' ? 'Admin' : 'User'} created: ${email}`);
  return user;
}

async function seed() {
  await connectDB();
  try {
    await createIfNotExists({ name: 'Seed User', email: 'user@gmail.com', password: 'Password@123', role: 'user' });
    await createIfNotExists({ name: 'Seed Admin', email: 'admin@gmail.com', password: 'Password@123', role: 'admin' });
    console.log('Seeding complete.');
  } catch (err) {
    console.error('Seeding failed:', err);
  } finally {
    try {
      await mongoose.disconnect();
    } catch (e) {
      // ignore
    }
    process.exit(0);
  }
}

seed();
