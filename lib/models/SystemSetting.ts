import mongoose, { Schema, Model, Document } from 'mongoose';

export interface ISystemSetting extends Document {
  settingKey: string;
  settingValue: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const SystemSettingSchema = new Schema(
  {
    settingKey: { type: String, required: true, unique: true, trim: true },
    settingValue: { type: String, required: true },
    description: { type: String, default: null },
  },
  { timestamps: true }
);

const SystemSetting: Model<ISystemSetting> =
  mongoose.models.SystemSetting ||
  mongoose.model<ISystemSetting>('SystemSetting', SystemSettingSchema);

export const CLEANING_EDITS_KEY = 'cleaning_edits_enabled';

export default SystemSetting;
