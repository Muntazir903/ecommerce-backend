import { Request, Response } from 'express';
import { asyncHandler } from '../utils/async-handler.js';
import {
  register,
  login,
  logout,
  refreshToken,
  getCurrentUser,
  changePassword,
  forgotPassword,
  resetPassword,
  updateUserRole,
  getAllUsersService,
  updateUserAdminService,
  deleteUserAdminService,
  createCustomerAdminService,
} from '../services/auth.service.js';
import {
  validateRegister,
  validateLogin,
  validateChangePassword,
  validateForgotPassword,
  validateResetPassword,
} from '../validators/auth.validator.js';
import {
  RegisterDto,
  LoginDto,
  ChangePasswordDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  UpdateUserRoleDto,
} from '../dto/auth.dto.js';
import { HTTP_STATUS } from '../shared/httpStatus.js';

export const registerController = asyncHandler(
  async (req: Request<{}, {}, RegisterDto>, res: Response) => {
    validateRegister(req.body);

    const result = await register(req.body);

    return res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'User registered successfully',
      data: result,
    });
  },
);

export const loginController = asyncHandler(
  async (req: Request<{}, {}, LoginDto>, res: Response) => {
    validateLogin(req.body);

    const result = await login(req.body);

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Login successful',
      data: {
        user: result.user,
        accessToken: result.accessToken,
      },
    });
  },
);

export const logoutController = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    await logout(userId);

    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
    });

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Logout successful',
    });
  },
);

export const refreshTokenController = asyncHandler(
  async (req: Request, res: Response) => {
    const token = req.cookies.refreshToken;

    if (!token) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Refresh token not found',
      });
    }

    const result = await refreshToken(token);

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/',
    });

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Token refreshed successfully',
      data: {
        accessToken: result.accessToken,
      },
    });
  },
);

export const getCurrentUserController = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const user = await getCurrentUser(userId);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: user,
    });
  },
);

export const changePasswordController = asyncHandler(
  async (req: Request<{}, {}, ChangePasswordDto>, res: Response) => {
    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    validateChangePassword(req.body);

    await changePassword(userId, req.body);

    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
    });

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Password changed successfully',
    });
  },
);

export const forgotPasswordController = asyncHandler(
  async (req: Request<{}, {}, ForgotPasswordDto>, res: Response) => {
    validateForgotPassword(req.body.email);

    await forgotPassword(req.body.email);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'If the email exists, a reset token has been sent',
    });
  },
);

export const resetPasswordController = asyncHandler(
  async (req: Request<{}, {}, ResetPasswordDto>, res: Response) => {
    validateResetPassword(req.body.token, req.body.newPassword);

    await resetPassword(req.body.token, req.body.newPassword);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Password reset successfully',
    });
  },
);

export const updateUserRoleController = asyncHandler(
  async (
    req: Request<{ userId: string }, {}, UpdateUserRoleDto>,
    res: Response,
  ) => {
    const userId = parseInt(req.params.userId, 10);

    const user = await updateUserRole(userId, req.body);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'User role updated successfully',
      data: user,
    });
  },
);

export const getAllUsersController = asyncHandler(
  async (req: Request<{}, {}, {}, any>, res: Response) => {
    const userRole = (req as any).user?.role;
    if (userRole !== 'ADMIN') {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: 'Only admins can view all users',
      });
    }

    const query = {
      page: req.query.page ? parseInt(String(req.query.page), 10) : undefined,
      limit: req.query.limit ? parseInt(String(req.query.limit), 10) : undefined,
      search: req.query.search as string,
      role: req.query.role as string,
    };

    const result = await getAllUsersService(query);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result,
    });
  },
);

export const updateUserAdminController = asyncHandler(
  async (
    req: Request<{ userId: string }, {}, any>,
    res: Response,
  ) => {
    const userRole = (req as any).user?.role;
    if (userRole !== 'ADMIN') {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: 'Only admins can update users',
      });
    }

    const userId = parseInt(req.params.userId, 10);
    const user = await updateUserAdminService(userId, req.body);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'User updated successfully',
      data: user,
    });
  },
);

export const deleteUserAdminController = asyncHandler(
  async (req: Request<{ userId: string }>, res: Response) => {
    const userRole = (req as any).user?.role;
    if (userRole !== 'ADMIN') {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: 'Only admins can delete users',
      });
    }

    const userId = parseInt(req.params.userId, 10);
    await deleteUserAdminService(userId);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'User deleted successfully',
    });
  },
);

export const createCustomerAdminController = asyncHandler(
  async (req: Request<{}, {}, any>, res: Response) => {
    const userRole = (req as any).user?.role;
    if (userRole !== 'ADMIN') {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: 'Only admins can create customers',
      });
    }

    const user = await createCustomerAdminService(req.body);

    return res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Customer created successfully',
      data: user,
    });
  },
);
