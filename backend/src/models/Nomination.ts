import mongoose, { Document, Schema, Types } from 'mongoose';
import { AGE_GROUPS, AgeGroup } from './AwardCategory';

export type NominationType = 'self' | 'someone';
export type NominationStatus = 'Pending' | 'Accepted' | 'Rejected';

export interface IGuardianInfo {
  guardianName: string;
  relationship: string;
  guardianPhone: string;
  guardianEmail: string;
}

export interface INomination extends Document {
  nominationId: string;
  nominatedBy: Types.ObjectId;
  awardCategory: Types.ObjectId;
  nominationType: NominationType;
  nomineeName: string;
  ageGroup: AgeGroup;
  mobileNumber: string;
  email: string;
  socialMediaUrl: string;
  biography: string;
  guardianInfo?: IGuardianInfo;
  status: NominationStatus;
  adminRemarks: string;
  reviewedBy?: Types.ObjectId;
  reviewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const guardianInfoSchema = new Schema<IGuardianInfo>(
  {
    guardianName: {
      type: String,
      required: [true, 'Parent or legal guardian name is required for ages 8-17'],
      trim: true,
    },
    relationship: {
      type: String,
      required: [true, 'Guardian relationship is required for ages 8-17'],
      trim: true,
    },
    guardianPhone: {
      type: String,
      required: [true, 'Guardian contact number is required for ages 8-17'],
      trim: true,
    },
    guardianEmail: {
      type: String,
      required: [true, 'Guardian email is required for ages 8-17'],
      lowercase: true,
      trim: true,
    },
  },
  { _id: false }
);

const nominationSchema = new Schema<INomination>(
  {
    nominationId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    nominatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    awardCategory: {
      type: Schema.Types.ObjectId,
      ref: 'AwardCategory',
      required: true,
      index: true,
    },
    nominationType: {
      type: String,
      enum: ['self', 'someone'],
      required: [true, 'Nomination type (self or someone) is required'],
    },
    nomineeName: {
      type: String,
      required: [true, 'Nominee name is required'],
      trim: true,
      minlength: [2, 'Nominee name must be at least 2 characters'],
      maxlength: [120, 'Nominee name cannot exceed 120 characters'],
    },
    ageGroup: {
      type: String,
      enum: AGE_GROUPS,
      required: [true, 'Age group is required'],
    },
    mobileNumber: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true,
      minlength: [7, 'Mobile number must be at least 7 characters'],
      maxlength: [20, 'Mobile number cannot exceed 20 characters'],
    },
    email: {
      type: String,
      required: [true, 'Nominee email address is required'],
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid nominee email address'],
    },
    socialMediaUrl: {
      type: String,
      required: [true, 'Social media profile URL is required'],
      trim: true,
    },
    biography: {
      type: String,
      required: [true, 'Introduction or short biography is required'],
      trim: true,
      minlength: [20, 'Biography must be at least 20 characters'],
      maxlength: [2500, 'Biography cannot exceed 2500 characters'],
    },
    guardianInfo: {
      type: guardianInfoSchema,
      required: function (this: INomination) {
        return this.ageGroup === '8-17';
      },
    },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected'],
      default: 'Pending',
      index: true,
    },
    adminRemarks: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Admin remarks cannot exceed 1000 characters'],
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate nominations: one user per award category, and one nominee email per award category
nominationSchema.index({ nominatedBy: 1, awardCategory: 1 }, { unique: true });
nominationSchema.index({ awardCategory: 1, email: 1 }, { unique: true });

export const Nomination = mongoose.model<INomination>('Nomination', nominationSchema);
