// Script to drop problematic MongoDB indexes
require('dotenv').config();
const mongoose = require('mongoose');

console.log('🔧 Connecting to MongoDB to drop problematic indexes...');

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('✅ Connected to MongoDB');
    
    // Get the Creator collection
    const db = mongoose.connection.db;
    const creatorsCollection = db.collection('creators');
    
    try {
      // Drop all indexes except _id
      await creatorsCollection.dropIndexes();
      console.log('✅ Dropped all old indexes from creators collection');
      
      // Recreate only the safe indexes
      await creatorsCollection.createIndex({ displayName: 'text', bio: 'text' });
      await creatorsCollection.createIndex({ rating: -1 });
      await creatorsCollection.createIndex({ 'platforms.followers': -1 });
      
      console.log('✅ Created new safe indexes');
      console.log('');
      console.log('🎉 All fixed! You can now sign up without errors.');
      
      process.exit(0);
    } catch (error) {
      console.log('⚠️  No indexes to drop (this is okay for new database)');
      console.log('Error:', error.message);
      process.exit(0);
    }
  })
  .catch((error) => {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  });

