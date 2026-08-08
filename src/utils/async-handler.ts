import { NextFunction, Request, Response } from 'express';

export const asyncHandler =
  <P = {}, ResBody = any, ReqBody = any, Query = {}, Locals extends Record<string, any> = Record<string, any>>(
    fn: (
      req: Request<P, ResBody, ReqBody, Query, Locals>,
      res: Response<ResBody, Locals>,
      next: NextFunction,
    ) => Promise<unknown>,
  ) =>
  (
    req: Request<P, ResBody, ReqBody, Query, Locals>,
    res: Response<ResBody, Locals>,
    next: NextFunction,
  ) =>
    Promise.resolve(fn(req, res, next)).catch(next);