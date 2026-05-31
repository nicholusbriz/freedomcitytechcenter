import mongoose, { Schema, Model, Document, Types } from 'mongoose';

export interface IGradeHistoryEntry {
  oldGrade: string | null;
  newGrade: string;
  changedBy: Types.ObjectId;
  changedAt: Date;
}

export interface ISubmissionCourse {
  _id?: Types.ObjectId;
  name: string;
  credits: number;
  grade: string | null;
  gradePoints: number | null;
  currentWeekGrade: string | null;
  currentWeekGradePoints: number | null;
  currentWeekNumber: number | null;
  lastUpdatedBy: Types.ObjectId | null;
  lastUpdatedAt: Date | null;
  gradeHistory: IGradeHistoryEntry[];
}

export interface ISubmission extends Document {
  userId: Types.ObjectId;
  semesterId: Types.ObjectId;
  courses: ISubmissionCourse[];
  takesReligion: boolean;
  submittedAt: Date;
  lastEditedAt: Date;
  overallGPA: number | null;
  status: 'pending' | 'in-progress' | 'completed';
  createdAt: Date;
  updatedAt: Date;
}

const GradeHistorySchema = new Schema(
  {
    oldGrade: { type: String, default: null },
    newGrade: { type: String, required: true },
    changedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const CourseSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    credits: { type: Number, required: true, min: 0 },
    grade: { type: String, default: null },
    gradePoints: { type: Number, default: null },
    currentWeekGrade: { type: String, default: null },
    currentWeekGradePoints: { type: Number, default: null },
    currentWeekNumber: { type: Number, default: null },
    lastUpdatedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    lastUpdatedAt: { type: Date, default: null },
    gradeHistory: { type: [GradeHistorySchema], default: [] },
  },
  { _id: true }
);

const SubmissionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    semesterId: { type: Schema.Types.ObjectId, ref: 'Semester', required: true },
    courses: { type: [CourseSchema], default: [] },
    takesReligion: { type: Boolean, default: false },
    submittedAt: { type: Date, default: Date.now },
    lastEditedAt: { type: Date, default: Date.now },
    overallGPA: { type: Number, default: null },
    status: {
      type: String,
      enum: ['pending', 'in-progress', 'completed'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

SubmissionSchema.index({ userId: 1, semesterId: 1 }, { unique: true });
SubmissionSchema.index({ semesterId: 1 });

const Submission: Model<ISubmission> =
  mongoose.models.Submission ||
  mongoose.model<ISubmission>('Submission', SubmissionSchema);

export default Submission;
