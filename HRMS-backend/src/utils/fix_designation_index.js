import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Designation from '../models/Designation.js';

dotenv.config();

const fixIndex = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Drop the unique index on title if it exists
    try {
      await Designation.collection.dropIndex('title_1');
      console.log('✅ Dropped unique index on title');
    } catch (error) {
      if (error.code === 27 || error.codeName === 'IndexNotFound') {
        console.log('ℹ️  Index on title does not exist (already fixed)');
      } else {
        throw error;
      }
    }

    // Ensure code index exists (should be unique)
    try {
      await Designation.collection.createIndex({ code: 1 }, { unique: true });
      console.log('✅ Ensured unique index on code');
    } catch (error) {
      console.log('ℹ️  Index on code already exists');
    }

    console.log('--- Fix Completed ---');
    process.exit(0);
  } catch (error) {
    console.error('❌ Fix Failed:', error);
    process.exit(1);
  }
};

fixIndex();

