import { NextFunction, Response } from 'express';
import mongoose from 'mongoose';
import { AwardCategory, slugifyTitle } from '../models/AwardCategory';
import { Nomination } from '../models/Nomination';
import { User } from '../models/User';
import { AuthRequest } from '../middleware/auth';
import { AppError, sendSuccess } from '../utils/apiResponse';
import { buildPaginationMeta, parsePagination } from '../utils/pagination';

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function getDashboardStats(
  _req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const [
      totalUsers,
      totalNominations,
      pendingNominations,
      acceptedNominations,
      rejectedNominations,
      totalAwards,
      activeAwards,
      categoryBreakdown,
      ageGroupBreakdown,
      recentNominations,
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Nomination.countDocuments(),
      Nomination.countDocuments({ status: 'Pending' }),
      Nomination.countDocuments({ status: 'Accepted' }),
      Nomination.countDocuments({ status: 'Rejected' }),
      AwardCategory.countDocuments(),
      AwardCategory.countDocuments({ isActive: true }),
      Nomination.aggregate([
        {
          $group: {
            _id: '$awardCategory',
            total: { $sum: 1 },
            pending: { $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] } },
            accepted: { $sum: { $cond: [{ $eq: ['$status', 'Accepted'] }, 1, 0] } },
            rejected: { $sum: { $cond: [{ $eq: ['$status', 'Rejected'] }, 1, 0] } },
          },
        },
        {
          $lookup: {
            from: 'awardcategories',
            localField: '_id',
            foreignField: '_id',
            as: 'award',
          },
        },
        { $unwind: '$award' },
        {
          $project: {
            _id: 0,
            awardId: '$award._id',
            title: '$award.title',
            badgeLabel: '$award.badgeLabel',
            accentColor: '$award.accentColor',
            total: 1,
            pending: 1,
            accepted: 1,
            rejected: 1,
          },
        },
        { $sort: { total: -1 } },
      ]),
      Nomination.aggregate([
        { $group: { _id: '$ageGroup', count: { $sum: 1 } } },
        { $project: { _id: 0, ageGroup: '$_id', count: 1 } },
        { $sort: { ageGroup: 1 } },
      ]),
      Nomination.find()
        .populate('awardCategory', 'title badgeLabel accentColor')
        .populate('nominatedBy', 'fullName email')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    sendSuccess(res, 200, 'Admin dashboard statistics fetched successfully', {
      stats: {
        totalUsers,
        totalNominations,
        pendingNominations,
        acceptedNominations,
        rejectedNominations,
        totalAwards,
        activeAwards,
      },
      categoryBreakdown,
      ageGroupBreakdown,
      recentNominations,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAllNominations(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { search, status, awardCategoryId, ageGroup, nominationType } = req.query;
    const { page, limit, skip } = parsePagination(req.query as Record<string, unknown>, 10, 100);

    const filter: Record<string, unknown> = {};

    if (typeof status === 'string' && ['Pending', 'Accepted', 'Rejected'].includes(status)) {
      filter.status = status;
    }

    if (typeof awardCategoryId === 'string' && mongoose.Types.ObjectId.isValid(awardCategoryId)) {
      filter.awardCategory = new mongoose.Types.ObjectId(awardCategoryId);
    }

    if (typeof ageGroup === 'string' && ageGroup.trim() && ageGroup !== 'all') {
      filter.ageGroup = ageGroup.trim();
    }

    if (typeof nominationType === 'string' && ['self', 'someone'].includes(nominationType)) {
      filter.nominationType = nominationType;
    }

    if (typeof search === 'string' && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { nominationId: regex },
        { nomineeName: regex },
        { email: regex },
        { mobileNumber: regex },
      ];
    }

    const [nominations, total] = await Promise.all([
      Nomination.find(filter)
        .populate('awardCategory', 'title slug badgeLabel iconName accentColor')
        .populate('nominatedBy', 'fullName email phone organization')
        .populate('reviewedBy', 'fullName email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Nomination.countDocuments(filter),
    ]);

    sendSuccess(
      res,
      200,
      'All nominations fetched successfully',
      { nominations },
      { pagination: buildPaginationMeta(total, page, limit) }
    );
  } catch (err) {
    next(err);
  }
}

export async function updateNominationStatus(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const idParam = String(req.params.id);
    const { status, adminRemarks } = req.body;

    const query = mongoose.Types.ObjectId.isValid(idParam)
      ? { _id: idParam }
      : { nominationId: idParam.toUpperCase() };

    const nomination = await Nomination.findOne(query);
    if (!nomination) {
      throw new AppError('Nomination record not found.', 404, 'NOMINATION_NOT_FOUND');
    }

    nomination.status = status;
    if (typeof adminRemarks === 'string') {
      nomination.adminRemarks = adminRemarks.trim();
    }
    nomination.reviewedBy = req.user?._id;
    nomination.reviewedAt = new Date();

    await nomination.save();
    await nomination.populate([
      { path: 'awardCategory', select: 'title slug badgeLabel iconName accentColor' },
      { path: 'nominatedBy', select: 'fullName email phone organization' },
      { path: 'reviewedBy', select: 'fullName email' },
    ]);

    sendSuccess(res, 200, `Nomination marked as ${status}`, { nomination });
  } catch (err) {
    next(err);
  }
}

export async function createAwardCategory(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const {
      title,
      description,
      eligibilityCriteria,
      eligibilitySummary,
      allowedAgeGroups,
      badgeLabel,
      iconName,
      accentColor,
      isActive,
    } = req.body;

    const slug = slugifyTitle(title);
    const existing = await AwardCategory.findOne({
      $or: [{ title: new RegExp(`^${escapeRegex(title)}$`, 'i') }, { slug }],
    });
    if (existing) {
      throw new AppError('An award category with this title already exists.', 409, 'AWARD_EXISTS');
    }

    const summary =
      eligibilitySummary && eligibilitySummary.trim().length > 0
        ? eligibilitySummary.trim()
        : (eligibilityCriteria as string[]).join(' • ');

    const award = await AwardCategory.create({
      title,
      slug,
      description,
      eligibilityCriteria,
      eligibilitySummary: summary,
      allowedAgeGroups,
      badgeLabel,
      iconName,
      accentColor,
      isActive,
      createdBy: req.user?._id,
    });

    sendSuccess(res, 201, 'Award category created successfully', { award });
  } catch (err) {
    next(err);
  }
}

export async function updateAwardCategory(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid award category identifier.', 400, 'INVALID_AWARD_ID');
    }

    const award = await AwardCategory.findById(id);
    if (!award) {
      throw new AppError('Award category not found.', 404, 'AWARD_NOT_FOUND');
    }

    const updates = req.body;
    if (updates.title && updates.title !== award.title) {
      const nextSlug = slugifyTitle(updates.title);
      const duplicate = await AwardCategory.findOne({
        _id: { $ne: award._id },
        $or: [{ title: new RegExp(`^${escapeRegex(updates.title)}$`, 'i') }, { slug: nextSlug }],
      });
      if (duplicate) {
        throw new AppError('Another award category already uses this title.', 409, 'AWARD_EXISTS');
      }
      award.title = updates.title;
      award.slug = nextSlug;
    }

    if (updates.description !== undefined) award.description = updates.description;
    if (updates.eligibilityCriteria !== undefined) {
      award.eligibilityCriteria = updates.eligibilityCriteria;
      if (updates.eligibilitySummary === undefined) {
        award.eligibilitySummary = (updates.eligibilityCriteria as string[]).join(' • ');
      }
    }
    if (updates.eligibilitySummary !== undefined) award.eligibilitySummary = updates.eligibilitySummary;
    if (updates.allowedAgeGroups !== undefined) award.allowedAgeGroups = updates.allowedAgeGroups;
    if (updates.badgeLabel !== undefined) award.badgeLabel = updates.badgeLabel;
    if (updates.iconName !== undefined) award.iconName = updates.iconName;
    if (updates.accentColor !== undefined) award.accentColor = updates.accentColor;
    if (updates.isActive !== undefined) award.isActive = updates.isActive;

    await award.save();

    sendSuccess(res, 200, 'Award category updated successfully', { award });
  } catch (err) {
    next(err);
  }
}

export async function getAllUsers(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { search, role } = req.query;
    const { page, limit, skip } = parsePagination(req.query as Record<string, unknown>, 10, 100);

    const filter: Record<string, unknown> = {};
    if (typeof role === 'string' && ['user', 'admin'].includes(role)) {
      filter.role = role;
    }
    if (typeof search === 'string' && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { fullName: regex },
        { email: regex },
        { phone: regex },
        { organization: regex },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(filter),
    ]);

    const userIds = users.map((u) => u._id);
    const nominationStats = await Nomination.aggregate([
      { $match: { nominatedBy: { $in: userIds } } },
      {
        $group: {
          _id: '$nominatedBy',
          total: { $sum: 1 },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] } },
          accepted: { $sum: { $cond: [{ $eq: ['$status', 'Accepted'] }, 1, 0] } },
          rejected: { $sum: { $cond: [{ $eq: ['$status', 'Rejected'] }, 1, 0] } },
        },
      },
    ]);

    const statsMap = new Map(
      nominationStats.map((item) => [String(item._id), item])
    );

    const enrichedUsers = users.map((u) => {
      const stat = statsMap.get(String(u._id));
      return {
        ...u,
        nominationStats: {
          total: stat?.total || 0,
          pending: stat?.pending || 0,
          accepted: stat?.accepted || 0,
          rejected: stat?.rejected || 0,
        },
      };
    });

    sendSuccess(
      res,
      200,
      'Registered users fetched successfully',
      { users: enrichedUsers },
      { pagination: buildPaginationMeta(total, page, limit) }
    );
  } catch (err) {
    next(err);
  }
}

export async function getUserById(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = String(req.params.id);
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid user identifier.', 400, 'INVALID_USER_ID');
    }

    const user = await User.findById(id).lean();
    if (!user) {
      throw new AppError('User not found.', 404, 'USER_NOT_FOUND');
    }

    const nominations = await Nomination.find({ nominatedBy: user._id })
      .populate('awardCategory', 'title slug badgeLabel iconName accentColor')
      .sort({ createdAt: -1 });

    sendSuccess(res, 200, 'User details fetched successfully', {
      user,
      nominations,
    });
  } catch (err) {
    next(err);
  }
}
