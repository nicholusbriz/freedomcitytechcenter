/**
 * Script to check what collections exist and their document counts
 */

import 'dotenv/config';
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/freedom';

async function checkCollections() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('Database connection not available');
    }

    // List all collections
    const collections = await db.listCollections().toArray();
    console.log(`\nFound ${collections.length} collections:\n`);

    for (const coll of collections) {
      const count = await db.collection(coll.name).countDocuments();
      console.log(`- ${coll.name}: ${count} documents`);
    }

    // Specifically check the three submission-related collections
    console.log('\n--- Submission Collections ---');
    const submissionCount = await db.collection('submission').countDocuments();
    const submissionsCount = await db.collection('submissions').countDocuments();
    const studentsubmissionsCount = await db.collection('studentsubmissions').countDocuments();

    console.log(`submission: ${submissionCount} documents`);
    console.log(`submissions: ${submissionsCount} documents`);
    console.log(`studentsubmissions: ${studentsubmissionsCount} documents`);
  } catch (error) {
    console.error('Check failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
  }
}

// Run the check
checkCollections();
