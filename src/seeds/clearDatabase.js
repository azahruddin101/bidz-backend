require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/database');
const User = require('../models/User');
const DeletedUser = require('../models/DeletedUser');

async function clearDatabase() {
  await connectDB();
  try {
    console.log('Clearing database...');
    
    await User.deleteMany({});
    console.log('✓ Users cleared');
    
    await DeletedUser.deleteMany({});
    console.log('✓ Deleted users cleared');
    
    console.log('\n✅ Database cleared successfully!');
    console.log('You can now run: node src/seeds/seedUsers.js');
  } catch (err) {
    console.error('❌ Error clearing database:', err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

clearDatabase();
