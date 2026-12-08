import { NextFunction, Request, Response } from 'express';
import { ZodError, ZodSchema } from 'zod';
import { AppError } from '../utils/apiResponse';

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const details = err.errors.map((issue) => ({
          field: issue.path.join('.') || 'body',
          message: issue.message,
        }));
        next(
          new AppError(
            details[0]?.message || 'Validation failed',
            400,
            'VALIDATION_ERROR',
            details
          )
        );
        return;
      }
      next(err);
    }
  };
}
