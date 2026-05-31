import mongoose, { Schema, Model, Document, Types } from 'mongoose';

export type AttendanceStatus = 'pending' | 'present' | 'absent';

export interface ICleaningRegistration extends Document {
  userId: Types.ObjectId;
  cleaningDayId: Types.ObjectId;
  changeRequested: boolean;
  requestedNewDayId: Types.ObjectId | null;
  attendanceStatus: AttendanceStatus;
  markedAt: Date | null;
  markedBy: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const CleaningRegistrationSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    cleaningDayId: {
      type: Schema.Types.ObjectId,
      ref: 'CleaningDay',
      required: true,
    },
    changeRequested: { type: Boolean, default: false },
    requestedNewDayId: {
      type: Schema.Types.ObjectId,
      ref: 'CleaningDay',
      default: null,
    },
    attendanceStatus: {
      type: String,
      enum: ['pending', 'present', 'absent'],
      default: 'pending',
    },
    markedAt: { type: Date, default: null },
    markedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

CleaningRegistrationSchema.index({ cleaningDayId: 1 });
CleaningRegistrationSchema.index({ changeRequested: 1 });

const CleaningRegistration: Model<ICleaningRegistration> =
  mongoose.models.CleaningRegistration ||
  mongoose.model<ICleaningRegistration>('CleaningRegistration', CleaningRegistrationSchema);

export default CleaningRegistration;
