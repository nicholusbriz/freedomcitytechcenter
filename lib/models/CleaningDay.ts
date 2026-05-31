import mongoose, { Schema, Model, Document } from 'mongoose';

export interface ICleaningDay extends Document {
  dayOfWeek: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  cleaningDate: Date;
  capacityLimit: number;
  currentRegistrations: number;
  isOpen: boolean;
  isFull: boolean;
  weekLabel?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CleaningDaySchema = new Schema(
  {
    dayOfWeek: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      required: true,
    },
    cleaningDate: { type: Date, required: true, unique: true },
    capacityLimit: { type: Number, default: 4, min: 1 },
    currentRegistrations: { type: Number, default: 0, min: 0 },
    isOpen: { type: Boolean, default: true },
    isFull: { type: Boolean, default: false },
    weekLabel: { type: String, default: '' },
  },
  { timestamps: true }
);

CleaningDaySchema.index({ isOpen: 1, isFull: 1 });

const CleaningDay: Model<ICleaningDay> =
  mongoose.models.CleaningDay || mongoose.model<ICleaningDay>('CleaningDay', CleaningDaySchema);

export default CleaningDay;
