import { NextFunction, Response } from 'express';
import mongoose from 'mongoose';
import { AwardCategory } from '../models/AwardCategory';
import { Nomination } from '../models/Nomination';
import { AuthRequest } from '../middleware/auth';
import { AppError, sendSuccess } from '../utils/apiResponse';
import { generateUniqueNominationId } from '../utils/nominationId';
import { buildPaginationMeta, parsePagination } from '../utils/pagination';

export async function createNomination(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
    }

    const {
      awardCategoryId,
      nominationType,
      nomineeName,
      ageGroup,
      mobileNumber,
      email,
      socialMediaUrl,
      biography,
      guardianInfo,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(awardCategoryId)) {
      throw new AppError('Invalid award category identifier.', 400, 'INVALID_AWARD_ID');
    }

    const category = await AwardCategory.findById(awardCategoryId);
    if (!category) {
      throw new AppError('Selected award category does not exist.', 404, 'AWARD_NOT_FOUND');
    }

    if (!category.isActive) {
      throw new AppError(
        'This award category is currently inactive and not accepting nominations.',
        400,
        'AWARD_INACTIVE'
      );
    }

    if (
      Array.isArray(category.allowedAgeGroups) &&
      category.allowedAgeGroups.length > 0 &&
      !category.allowedAgeGroups.includes(ageGroup)
    ) {
      throw new AppError(
        `Age group "${ageGroup}" is not eligible for "${category.title}". Allowed age groups: ${category.allowedAgeGroups.join(', ')}.`,
        400,
        'INELIGIBLE_AGE_GROUP'
      );
    }

    // Rule: Prevent duplicate nomination by the same user in the same category
    const existingUserCategoryNomination = await Nomination.findOne({
      nominatedBy: req.user._id,
      awardCategory: category._id,
    });
    if (existingUserCategoryNomination) {
      throw new AppError(
        `Duplicate nomination prevented: you have already submitted a nomination in "${category.title}".`,
        409,
        'DUPLICATE_USER_CATEGORY_NOMINATION'
      );
    }

    // Rule: Maximum of two distinct award categories per registered user
    const distinctCategoryIds = await Nomination.distinct('awardCategory', {
      nominatedBy: req.user._id,
    });
    if (distinctCategoryIds.length >= 2) {
      throw new AppError(
        'Nomination limit reached: a registered user can nominate in a maximum of two distinct award categories.',
        400,
        'MAX_CATEGORIES_EXCEEDED'
      );
    }

    // Rule: Prevent duplicate nomination for the same nominee email in the same award category
    const normalizedEmail = String(email).toLowerCase().trim();
    const existingNomineeInCategory = await Nomination.findOne({
      awardCategory: category._id,
      email: normalizedEmail,
    });
    if (existingNomineeInCategory) {
      throw new AppError(
        `Duplicate nomination prevented: a nomination for "${normalizedEmail}" already exists in "${category.title}".`,
        409,
        'DUPLICATE_NOMINEE_NOMINATION'
      );
    }

    // Rule: Parent/legal guardian information required when ageGroup is 8-17
    if (ageGroup === '8-17' && !guardianInfo) {
      throw new AppError(
        'Parent or legal guardian information is required when age group is 8-17 years.',
        400,
        'GUARDIAN_INFO_REQUIRED'
      );
    }

    const nominationId = await generateUniqueNominationId();

    const nomination = await Nomination.create({
      nominationId,
      nominatedBy: req.user._id,
      awardCategory: category._id,
      nominationType,
      nomineeName,
      ageGroup,
      mobileNumber,
      email: normalizedEmail,
      socialMediaUrl,
      biography,
      ...(ageGroup === '8-17' ? { guardianInfo } : {}),
      status: 'Pending',
    });

    await nomination.populate('awardCategory', 'title slug badgeLabel iconName accentColor');

    const updatedDistinctIds = await Nomination.distinct('awardCategory', {
      nominatedBy: req.user._id,
    });

    sendSuccess(res, 201, 'Nomination submitted successfully', {
      nomination,
      quota: {
        used: updatedDistinctIds.length,
        max: 2,
        remaining: Math.max(0, 2 - updatedDistinctIds.length),
        nominatedCategoryIds: updatedDistinctIds.map(String),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getMyNominations(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
    }

    const { status, search } = req.query;
    const { page, limit, skip } = parsePagination(req.query as Record<string, unknown>, 10, 50);

    const filter: Record<string, unknown> = { nominatedBy: req.user._id };
    if (typeof status === 'string' && ['Pending', 'Accepted', 'Rejected'].includes(status)) {
      filter.status = status;
    }

    if (typeof search === 'string' && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ nominationId: regex }, { nomineeName: regex }, { email: regex }];
    }

    const [nominations, total, allUserCategoryIds] = await Promise.all([
      Nomination.find(filter)
        .populate('awardCategory', 'title slug description badgeLabel iconName accentColor')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Nomination.countDocuments(filter),
      Nomination.distinct('awardCategory', { nominatedBy: req.user._id }),
    ]);

    sendSuccess(
      res,
      200,
      'Your nominations fetched successfully',
      {
        nominations,
        quota: {
          used: allUserCategoryIds.length,
          max: 2,
          remaining: Math.max(0, 2 - allUserCategoryIds.length),
          nominatedCategoryIds: allUserCategoryIds.map(String),
        },
      },
      {
        pagination: buildPaginationMeta(total, page, limit),
      }
    );
  } catch (err) {
    next(err);
  }
}
