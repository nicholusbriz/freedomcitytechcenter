/**
 * Script to check semester status
 */

import 'dotenv/config';
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/freedom';

async function checkSemester() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('Database connection not available');
    }

    const semesterCollection = db.collection('semesters');
    const semesters = await semesterCollection.find({}).toArray();

    console.log(`\nFound ${semesters.length} semesters:\n`);

    for (const semester of semesters) {
      console.log(`- ${semester.name}`);
      console.log(`  ID: ${semester._id}`);
      console.log(`  isActive: ${semester.isActive}`);
      console.log(`  submissionDeadline: ${semester.submissionDeadline}`);
      console.log(`  gradingDeadline: ${semester.gradingDeadline}`);
      console.log(`  canEdit: ${semester.canEdit}`);
      console.log('');
    }

    // Check submissions
    const submissionCollection = db.collection('submissions');
    const submissions = await submissionCollection.find({}).limit(5).toArray();

    console.log(`\nSample submissions (first 5):\n`);

    for (const sub of submissions) {
      console.log(`- Submission ID: ${sub._id}`);
      console.log(`  userId: ${sub.userId}`);
      console.log(`  semesterId: ${sub.semesterId}`);
      console.log(`  courses: ${sub.courses?.length || 0}`);
      console.log('');
    }
  } catch (error) {
    console.error('Check failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
  }
}

checkSemester();
