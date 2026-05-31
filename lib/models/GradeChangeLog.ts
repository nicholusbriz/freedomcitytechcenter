import mongoose, { Schema, Model, Document, Types } from 'mongoose';

export interface IGradeChangeLog extends Document {
  submissionId: Types.ObjectId;
  userId: Types.ObjectId;
  userName: string;
  courseName: string;
  oldGrade: string | null;
  newGrade: string;
  changedBy: Types.ObjectId;
  changedByName: string;
  changedByRole: string;
  changedAt: Date;
  semesterId: Types.ObjectId;
  semesterName: string;
}

const GradeChangeLogSchema = new Schema(
  {
    submissionId: { type: Schema.Types.ObjectId, ref: 'Submission', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    userName: { type: String, required: true },
    courseName: { type: String, required: true },
    oldGrade: { type: String, default: null },
    newGrade: { type: String, required: true },
    changedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    changedByName: { type: String, required: true },
    changedByRole: { type: String, required: true },
    changedAt: { type: Date, default: Date.now },
    semesterId: { type: Schema.Types.ObjectId, ref: 'Semester', required: true },
    semesterName: { type: String, required: true },
  },
  { timestamps: false }
);

GradeChangeLogSchema.index({ changedAt: -1 });
GradeChangeLogSchema.index({ userId: 1 });
GradeChangeLogSchema.index({ changedBy: 1 });

const GradeChangeLog: Model<IGradeChangeLog> =
  mongoose.models.GradeChangeLog ||
  mongoose.model<IGradeChangeLog>('GradeChangeLog', GradeChangeLogSchema);

export default GradeChangeLog;
