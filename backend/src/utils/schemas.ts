import { z } from 'zod';
import { AGE_GROUPS } from '../models/AwardCategory';

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
  phone: z
    .string()
    .trim()
    .min(7, 'Mobile number must be at least 7 digits')
    .max(20, 'Mobile number cannot exceed 20 characters')
    .regex(/^[+\d\s()-]+$/, 'Mobile number contains invalid characters'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(100, 'Password cannot exceed 100 characters'),
  organization: z.string().trim().max(120).optional().default(''),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

const guardianInfoSchema = z.object({
  guardianName: z.string().trim().min(2, 'Guardian full name is required').max(100),
  relationship: z.string().trim().min(2, 'Guardian relationship is required').max(50),
  guardianPhone: z
    .string()
    .trim()
    .min(7, 'Guardian phone number must be at least 7 digits')
    .max(20)
    .regex(/^[+\d\s()-]+$/, 'Guardian phone number contains invalid characters'),
  guardianEmail: z.string().trim().email('Valid guardian email is required').toLowerCase(),
});

export const createNominationSchema = z
  .object({
    awardCategoryId: z.string().trim().min(1, 'Award category is required'),
    nominationType: z.enum(['self', 'someone'], {
      errorMap: () => ({ message: 'Nomination type must be either self or someone' }),
    }),
    nomineeName: z.string().trim().min(2, 'Nominee name must be at least 2 characters').max(120),
    ageGroup: z.enum(AGE_GROUPS, {
      errorMap: () => ({ message: `Age group must be one of: ${AGE_GROUPS.join(', ')}` }),
    }),
    mobileNumber: z
      .string()
      .trim()
      .min(7, 'Mobile number must be at least 7 digits')
      .max(20)
      .regex(/^[+\d\s()-]+$/, 'Mobile number contains invalid characters'),
    email: z.string().trim().email('Valid nominee email address is required').toLowerCase(),
    socialMediaUrl: z
      .string()
      .trim()
      .url('Please enter a valid social media profile URL (including https://)'),
    biography: z
      .string()
      .trim()
      .min(20, 'Introduction / biography must be at least 20 characters')
      .max(2500, 'Biography cannot exceed 2500 characters'),
    guardianInfo: guardianInfoSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.ageGroup === '8-17') {
      if (!data.guardianInfo) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['guardianInfo'],
          message: 'Parent or legal guardian information is required when age group is 8-17 years',
        });
      }
    }
  });

export const updateNominationStatusSchema = z.object({
  status: z.enum(['Pending', 'Accepted', 'Rejected'], {
    errorMap: () => ({ message: 'Status must be Pending, Accepted, or Rejected' }),
  }),
  adminRemarks: z.string().trim().max(1000).optional().default(''),
});

export const createAwardSchema = z.object({
  title: z.string().trim().min(3, 'Award title must be at least 3 characters').max(120),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(1500),
  eligibilityCriteria: z
    .array(z.string().trim().min(3, 'Each eligibility criterion must be at least 3 characters'))
    .min(1, 'At least one eligibility criterion is required'),
  eligibilitySummary: z.string().trim().max(500).optional(),
  allowedAgeGroups: z.array(z.enum(AGE_GROUPS)).min(1).optional().default([...AGE_GROUPS]),
  badgeLabel: z.string().trim().min(2).max(40).optional().default('Excellence'),
  iconName: z.string().trim().optional().default('Trophy'),
  accentColor: z.string().trim().optional().default('#C89B3C'),
  isActive: z.boolean().optional().default(true),
});

export const updateAwardSchema = z
  .object({
    title: z.string().trim().min(3).max(120).optional(),
    description: z.string().trim().min(10).max(1500).optional(),
    eligibilityCriteria: z.array(z.string().trim().min(3)).min(1).optional(),
    eligibilitySummary: z.string().trim().max(500).optional(),
    allowedAgeGroups: z.array(z.enum(AGE_GROUPS)).min(1).optional(),
    badgeLabel: z.string().trim().min(2).max(40).optional(),
    iconName: z.string().trim().optional(),
    accentColor: z.string().trim().optional(),
    isActive: z.boolean().optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, {
    message: 'At least one field must be provided for update',
  });
