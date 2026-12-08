import mongoose, { Document, Schema, Types } from 'mongoose';

export const AGE_GROUPS = ['8-17', '18-25', '26-35', '36-50', '51+'] as const;
export type AgeGroup = (typeof AGE_GROUPS)[number];

export interface IAwardCategory extends Document {
  title: string;
  slug: string;
  description: string;
  eligibilityCriteria: string[];
  eligibilitySummary: string;
  allowedAgeGroups: AgeGroup[];
  badgeLabel: string;
  iconName: string;
  accentColor: string;
  isActive: boolean;
  createdBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const awardCategorySchema = new Schema<IAwardCategory>(
  {
    title: {
      type: String,
      required: [true, 'Award title is required'],
      unique: true,
      trim: true,
      minlength: [3, 'Award title must be at least 3 characters'],
      maxlength: [120, 'Award title cannot exceed 120 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Award description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [1500, 'Description cannot exceed 1500 characters'],
    },
    eligibilityCriteria: {
      type: [String],
      required: [true, 'Eligibility criteria are required'],
      validate: {
        validator: (arr: string[]) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one eligibility criterion is required',
      },
    },
    eligibilitySummary: {
      type: String,
      trim: true,
      default: '',
    },
    allowedAgeGroups: {
      type: [String],
      enum: AGE_GROUPS,
      default: [...AGE_GROUPS],
      validate: {
        validator: (arr: string[]) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one allowed age group is required',
      },
    },
    badgeLabel: {
      type: String,
      trim: true,
      default: 'Excellence',
      maxlength: [40, 'Badge label cannot exceed 40 characters'],
    },
    iconName: {
      type: String,
      trim: true,
      default: 'Trophy',
    },
    accentColor: {
      type: String,
      trim: true,
      default: '#C89B3C',
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

awardCategorySchema.index({ title: 'text', description: 'text', eligibilitySummary: 'text', badgeLabel: 'text' });

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const AwardCategory = mongoose.model<IAwardCategory>('AwardCategory', awardCategorySchema);
