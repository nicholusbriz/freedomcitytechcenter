import mongoose, { Schema, Model, Document, Types } from 'mongoose';

export interface IWeeklyGrade extends Document {
  submissionId: Types.ObjectId;
  userId: Types.ObjectId;
  semesterId: Types.ObjectId;
  courseIndex: number;
  courseName: string;
  weekNumber: number; // 1-7
  grade: string;
  gradePoints: number;
  gradedBy: Types.ObjectId;
  gradedByName: string;
  gradedByRole: string;
  gradedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const WeeklyGradeSchema = new Schema(
  {
    submissionId: { type: Schema.Types.ObjectId, ref: 'Submission', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    semesterId: { type: Schema.Types.ObjectId, ref: 'Semester', required: true },
    courseIndex: { type: Number, required: true },
    courseName: { type: String, required: true },
    weekNumber: { type: Number, required: true, min: 1, max: 7 },
    grade: { type: String, required: true },
    gradePoints: { type: Number, required: true },
    gradedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    gradedByName: { type: String, required: true },
    gradedByRole: { type: String, required: true },
    gradedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Compound index to ensure one grade per course per week per user
WeeklyGradeSchema.index({ submissionId: 1, courseIndex: 1, weekNumber: 1 }, { unique: true });
WeeklyGradeSchema.index({ userId: 1, semesterId: 1 });
WeeklyGradeSchema.index({ semesterId: 1, weekNumber: 1 });
WeeklyGradeSchema.index({ gradedBy: 1 });

const WeeklyGrade: Model<IWeeklyGrade> =
  mongoose.models.WeeklyGrade ||
  mongoose.model<IWeeklyGrade>('WeeklyGrade', WeeklyGradeSchema);

export default WeeklyGrade;
