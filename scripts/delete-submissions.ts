/**
 * Script to delete all submissions from the submission collection
 * Use this before re-running the merge migration
 */

import 'dotenv/config';
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/freedom';

async function deleteSubmissions() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('Database connection not available');
    }

    const submissionCollection = db.collection('submission');

    // Count documents before deletion
    const count = await submissionCollection.countDocuments();
    console.log(`Found ${count} documents in submission collection`);

    if (count === 0) {
      console.log('No documents to delete. Exiting.');
      return;
    }

    // Delete all documents
    const result = await submissionCollection.deleteMany({});
    console.log(`Deleted ${result.deletedCount} documents from submission collection`);
  } catch (error) {
    console.error('Deletion failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run the deletion
deleteSubmissions();
