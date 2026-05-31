/**
 * Migration script to copy courses from submissions to user profiles
 * This ensures all user data is centralized in their profile
 */

import 'dotenv/config';
import mongoose from 'mongoose';
import Submission from '../lib/models/Submission';
import User from '../lib/models/User';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/freedom';

async function migrateCoursesToProfiles() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Fetch all submissions
    const submissions = await Submission.find({});
    console.log(`Found ${submissions.length} submissions`);

    let updatedCount = 0;
    let skippedCount = 0;

    for (const submission of submissions) {
      const user = await User.findById(submission.userId);

      if (!user) {
        console.log(`User not found for submission ${submission._id}`);
        continue;
      }

      // Convert submission courses to profile courses format
      const profileCourses = submission.courses.map((c: any) => ({
        name: c.name,
        code: c.code || '', // Some submissions might not have code
      }));

      // Update user profile with courses and takesReligion
      const needsUpdate =
        user.courses.length === 0 && profileCourses.length > 0;

      if (needsUpdate) {
        await User.findByIdAndUpdate(submission.userId, {
          courses: profileCourses,
          takesReligion: submission.takesReligion,
        });
        updatedCount++;
        console.log(
          `Updated user ${user.firstName} ${user.lastName} with ${profileCourses.length} courses`
        );
      } else {
        skippedCount++;
      }
    }

    console.log(`\nMigration complete:`);
    console.log(`- Updated ${updatedCount} users`);
    console.log(`- Skipped ${skippedCount} users (already had courses or no courses to migrate)`);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

// Run the migration
migrateCoursesToProfiles();
