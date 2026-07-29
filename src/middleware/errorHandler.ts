import { Request, Response, NextFunction } from 'express';
import { AppError } from '../errors/AppError.ts';

/**
 * Global Express error handling middleware.
 * Intercepts all errors thrown in routes and formats them consistently.
 */
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  // Operational, trusted error: send details to client
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
    });
  }

  // Non-operational, unknown error: log details and hide internals from client
  console.error('SYSTEM_ERROR [Uncaught Error]:', err);

  return res.status(500).json({
    status: 'error',
    message: 'Something went wrong on the server',
  });
}
