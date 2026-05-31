import mongoose, { Schema, Model, Document } from 'mongoose';

export interface ISemester extends Document {
  name: string;
  isActive: boolean;
  submissionDeadline: Date;
  gradingDeadline: Date;
  canEdit: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SemesterSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    isActive: { type: Boolean, default: false },
    submissionDeadline: { type: Date, required: true },
    gradingDeadline: { type: Date, required: true },
    canEdit: { type: Boolean, default: true },
  },
  { timestamps: true }
);

SemesterSchema.index({ isActive: 1 });

const Semester: Model<ISemester> =
  mongoose.models.Semester || mongoose.model<ISemester>('Semester', SemesterSchema);

export default Semester;
