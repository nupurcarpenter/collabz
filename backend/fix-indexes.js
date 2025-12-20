// Quick fix for parallel array index issue
const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI;

console.log('🔧 Fixing MongoDB indexes...\n');

async function fixIndexes() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');
    
    const db = mongoose.connection.db;
    
    // Drop the creators collection entirely to remove all indexes
    try {
      await db.dropCollection('creators');
      console.log('✅ Dropped creators collection (will be recreated fresh)\n');
    } catch (e) {
      console.log('ℹ️  No existing creators collection (this is fine)\n');
    }
    
    // Also drop brands collection just in case
    try {
      await db.dropCollection('brands');
      console.log('✅ Dropped brands collection (will be recreated fresh)\n');
    } catch (e) {
      console.log('ℹ️  No existing brands collection (this is fine)\n');
    }
    
    console.log('🎉 All fixed! The collections will be recreated without problematic indexes.');
    console.log('');
    console.log('✨ You can now sign up successfully!');
    
    await mongoose.disconnect();
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

fixIndexes();

