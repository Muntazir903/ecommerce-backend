import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError.js';
import { HTTP_STATUS } from '../shared/httpStatus.js';
import { UserRole } from '../dto/auth.dto.js';
import { asyncHandler } from '../utils/async-handler.js';

export const authorize = (...roles: UserRole[]) => {
  return asyncHandler(
    async (req: Request, res: Response, next: NextFunction) => {
      const user = req.user;

      if (!user) {
        throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Unauthorized');
      }

      if (!roles.includes(user.role)) {
        throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Insufficient permissions');
      }

      next();
    },
  );
};
