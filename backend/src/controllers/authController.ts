import { NextFunction, Request, Response } from 'express';
import { User } from '../models/User';
import { Nomination } from '../models/Nomination';
import { AuthRequest, signToken } from '../middleware/auth';
import { AppError, sendSuccess } from '../utils/apiResponse';

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { fullName, email, phone, password, organization } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      throw new AppError('An account with this email address already exists.', 409, 'EMAIL_EXISTS');
    }

    const user = await User.create({
      fullName,
      email,
      phone,
      password,
      organization,
      role: 'user',
    });

    const token = signToken(String(user._id), user.role);

    sendSuccess(res, 201, 'Registration successful', {
      user,
      token,
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    const token = signToken(String(user._id), user.role);
    const safeUser = user.toJSON();

    sendSuccess(res, 200, 'Login successful', {
      user: safeUser,
      token,
    });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      throw new AppError('Authentication required.', 401, 'UNAUTHORIZED');
    }

    const userNominations = await Nomination.find({ nominatedBy: req.user._id }).select(
      'awardCategory nominationId status'
    );
    const distinctCategoryIds = Array.from(
      new Set(userNominations.map((n) => String(n.awardCategory)))
    );

    sendSuccess(res, 200, 'Profile fetched successfully', {
      user: req.user,
      quota: {
        used: distinctCategoryIds.length,
        max: 2,
        remaining: Math.max(0, 2 - distinctCategoryIds.length),
        nominatedCategoryIds: distinctCategoryIds,
      },
    });
  } catch (err) {
    next(err);
  }
}
