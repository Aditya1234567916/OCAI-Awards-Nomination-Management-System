import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { AppError } from '../utils/apiResponse';
import { env } from '../config/env';

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, 'NOT_FOUND'));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
  }

  if (err instanceof TokenExpiredError) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'TOKEN_EXPIRED',
        message: 'Your session has expired. Please log in again.',
      },
    });
  }

  if (err instanceof JsonWebTokenError) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_TOKEN',
        message: 'Invalid authentication token.',
      },
    });
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: details[0]?.message || 'Database validation error',
        details,
      },
    });
  }

  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_ID',
        message: `Invalid identifier format for field "${err.path}".`,
      },
    });
  }

  // MongoDB duplicate key error
  if (typeof err === 'object' && err !== null && 'code' in err && (err as { code: number }).code === 11000) {
    const keyPattern = (err as { keyPattern?: Record<string, unknown> }).keyPattern || {};
    const fields = Object.keys(keyPattern);
    let message = 'A duplicate record already exists.';
    if (fields.includes('email') && fields.includes('awardCategory')) {
      message = 'Duplicate nomination prevented: this nominee email is already nominated in this award category.';
    } else if (fields.includes('nominatedBy') && fields.includes('awardCategory')) {
      message = 'Duplicate nomination prevented: you have already nominated in this award category.';
    } else if (fields.includes('email')) {
      message = 'An account with this email address already exists.';
    } else if (fields.includes('title') || fields.includes('slug')) {
      message = 'An award category with this title already exists.';
    }
    return res.status(409).json({
      success: false,
      error: {
        code: 'DUPLICATE_RECORD',
        message,
      },
    });
  }

  console.error('[Unhandled Error]', err);
  return res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message:
        env.nodeEnv === 'production'
          ? 'An unexpected server error occurred.'
          : err instanceof Error
          ? err.message
          : 'An unexpected server error occurred.',
    },
  });
}
