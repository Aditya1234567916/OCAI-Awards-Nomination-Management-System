import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { AwardCategory } from '../models/AwardCategory';
import { User } from '../models/User';
import { env } from '../config/env';
import { sendSuccess } from '../utils/apiResponse';
import { buildPaginationMeta, parsePagination } from '../utils/pagination';

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function getAwards(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { search, ageGroup, badge, includeInactive, status } = req.query;
    const { page, limit, skip } = parsePagination(req.query as Record<string, unknown>, 12, 50);

    // Check if caller is an authenticated admin when requesting inactive awards
    let isAdmin = false;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const decoded = jwt.verify(authHeader.slice(7).trim(), env.jwtSecret) as { sub: string };
        const caller = await User.findById(decoded.sub).select('role');
        if (caller?.role === 'admin') {
          isAdmin = true;
        }
      } catch {
        // Public fallback if token is invalid/expired on public endpoint
      }
    }

    const filter: Record<string, unknown> = {};

    if (!isAdmin || (includeInactive !== 'true' && !status)) {
      filter.isActive = true;
    } else if (status === 'active') {
      filter.isActive = true;
    } else if (status === 'inactive') {
      filter.isActive = false;
    }

    if (typeof search === 'string' && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { eligibilitySummary: regex },
        { eligibilityCriteria: regex },
        { badgeLabel: regex },
      ];
    }

    if (typeof ageGroup === 'string' && ageGroup.trim() && ageGroup !== 'all') {
      filter.allowedAgeGroups = ageGroup.trim();
    }

    if (typeof badge === 'string' && badge.trim() && badge !== 'all') {
      filter.badgeLabel = new RegExp(`^${escapeRegex(badge.trim())}$`, 'i');
    }

    const [awards, total, badges] = await Promise.all([
      AwardCategory.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      AwardCategory.countDocuments(filter),
      AwardCategory.distinct('badgeLabel', isAdmin ? {} : { isActive: true }),
    ]);

    sendSuccess(
      res,
      200,
      'Award categories fetched successfully',
      {
        awards,
        availableBadges: badges.sort(),
      },
      {
        pagination: buildPaginationMeta(total, page, limit),
      }
    );
  } catch (err) {
    next(err);
  }
}
