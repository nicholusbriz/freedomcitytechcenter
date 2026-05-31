import mongoose, { Schema, Model, Document } from 'mongoose';

export interface IUser extends Document {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: 'user' | 'tutor' | 'admin' | 'super_admin';
  assignedTutorId?: mongoose.Types.ObjectId;
  profileImage?: string | null;
  bio?: string | null;
  createdAt: Date;
  lastLoginAt?: Date;
  promotedBy?: mongoose.Types.ObjectId;
  promotedAt?: Date;
  isActive: boolean;
  resetToken?: string;
  resetTokenExpires?: Date;
  status: 'active' | 'inactive' | 'graduated' | 'dropped';
  internship: {
    isDoing: boolean;
    name: string | null;
    company?: string | null;
    role?: string | null;
  };
  currentSemesterId?: mongoose.Types.ObjectId | null;
  courses: Array<{
    name: string;
    code: string;
  }>;
  cleaningDayId?: mongoose.Types.ObjectId | null;
  takesReligion: boolean;
}

const UserSchema: Schema = new Schema(
  {
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
    },
    role: {
      type: String,
      enum: ['user', 'tutor', 'admin', 'super_admin'],
      default: 'user',
    },
    assignedTutorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    profileImage: {
      type: String,
      default: null,
      nullable: true,
    },
    bio: {
      type: String,
      default: null,
      nullable: true,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
    promotedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    promotedAt: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    resetToken: {
      type: String,
      default: null,
    },
    resetTokenExpires: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'graduated', 'dropped'],
      default: 'active',
    },
    internship: {
      isDoing: { type: Boolean, default: false },
      name: { type: String, default: null },
      company: { type: String, default: null },
      role: { type: String, default: null },
    },
    currentSemesterId: {
      type: Schema.Types.ObjectId,
      ref: 'Semester',
      default: null,
    },
    courses: {
      type: [{ name: String, code: String }],
      default: [],
    },
    cleaningDayId: {
      type: Schema.Types.ObjectId,
      ref: 'CleaningDay',
      default: null,
    },
    takesReligion: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
UserSchema.index({ role: 1 });
UserSchema.index({ assignedTutorId: 1 });
UserSchema.index({ status: 1 });

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
