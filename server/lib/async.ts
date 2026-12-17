import type { Request, Response, NextFunction, RequestHandler } from 'express';

/** Express 4 ne capture pas les erreurs des handlers async : on les transmet à next(). */
export function asyncHandler(fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
}
