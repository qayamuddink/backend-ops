import { Request, Response, NextFunction } from 'express';

/**
 * Structured request logging middleware.
 * Logs method, route, status code, and response time.
 */
export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const startTime = Date.now();

  // Listen for the response to finish before logging
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    console.log(
      `[${timestamp}] INFO: ${req.method} ${req.originalUrl} - ${res.statusCode} (${duration}ms)`
    );
  });

  next();
}
