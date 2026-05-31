/**
 * Migration script to merge studentsubmission collection into submission collection
 * This consolidates two duplicate collections into one
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import Submission from '../lib/models/Submission';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/freedom';

async function mergeStudentSubmissionToSubmission() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Get the studentsubmission collection
    const db = mongoose.connection.db;
    if (!db) {
      throw new Error('Database connection not available');
    }
    const studentSubmissionCollection = db.collection('studentsubmissions');
    const submissionCollection = db.collection('submission');

    // Count documents in studentsubmission
    const studentSubmissionCount = await studentSubmissionCollection.countDocuments();
    console.log(`Found ${studentSubmissionCount} documents in studentsubmission collection`);

    if (studentSubmissionCount === 0) {
      console.log('No documents to migrate. Exiting.');
      return;
    }

    // Fetch all documents from studentsubmission
    const studentSubmissions = await studentSubmissionCollection.find({}).toArray();
    console.log(`Fetched ${studentSubmissions.length} documents`);

    let migratedCount = 0;
    let skippedCount = 0;

    for (const studentSub of studentSubmissions) {
      // Check if submission already exists for this user and semester
      const existing = await submissionCollection.findOne({
        userId: studentSub.studentId,
        semesterId: studentSub.semesterId,
      });

      if (existing) {
        console.log(`Skipping - submission already exists for studentId ${studentSub.studentId}`);
        skippedCount++;
        continue;
      }

      // Transform studentsubmission document to submission format
      const submissionDoc = {
        userId: new mongoose.Types.ObjectId(studentSub.studentId), // Convert to ObjectId
        semesterId: new mongoose.Types.ObjectId(studentSub.semesterId), // Convert to ObjectId
        courses: (studentSub.courses || []).map((c: any) => ({
          name: c.name,
          credits: c.credits,
          grade: c.grade || null,
          gradePoints: c.gradePoints || null,
          currentWeekGrade: c.currentWeekGrade || null,
          currentWeekGradePoints: c.currentWeekGradePoints || null,
          currentWeekNumber: c.currentWeekNumber || null,
          lastUpdatedBy: c.lastUpdatedBy ? new mongoose.Types.ObjectId(c.lastUpdatedBy) : null,
          lastUpdatedAt: c.lastUpdatedAt || null,
          gradeHistory: c.gradeHistory || [],
        })),
        takesReligion: studentSub.takesReligion || false,
        submittedAt: studentSub.submittedAt || new Date(),
        lastEditedAt: studentSub.lastEditedAt || new Date(),
        overallGPA: studentSub.overallGPA || null,
        status: studentSub.status || 'pending',
      };

      // Use Submission model for proper schema validation
      await Submission.create(submissionDoc);
      migratedCount++;
      console.log(`Migrated submission for studentId ${studentSub.studentId}`);
    }

    console.log(`\nMigration complete:`);
    console.log(`- Migrated ${migratedCount} documents`);
    console.log(`- Skipped ${skippedCount} documents (already existed)`);
    console.log(`\nNext steps:`);
    console.log(`1. Verify the migration by checking the submission collection`);
    console.log(`2. If everything looks good, you can drop the studentsubmission collection:`);
    console.log(`   db.studentsubmission.drop()`);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run the migration
mergeStudentSubmissionToSubmission();
