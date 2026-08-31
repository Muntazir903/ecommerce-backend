import {
  findUserByEmail,
  findUserById,
  findUserByRefreshToken,
  findUserByResetToken,
  createUser,
  updateRefreshToken,
  updatePassword,
  setResetToken,
  clearResetToken,
  updateUser,
  deleteUser,
  findAllUsers,
} from '../repositories/auth.repository.js';
import {
  hashPassword,
  comparePassword,
  generateResetToken,
  hashResetToken,
  verifyResetToken,
} from '../utils/password.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt.js';
import { ApiError } from '../utils/ApiError.js';
import { HTTP_STATUS } from '../shared/httpStatus.js';
import {
  RegisterDto,
  LoginDto,
  ChangePasswordDto,
  UpdateUserRoleDto,
  AuthResponse,
  UserResponse,
  UserRole,
} from '../dto/auth.dto.js';

export const register = async (data: RegisterDto): Promise<AuthResponse> => {
  const existingUser = await findUserByEmail(data.email);
  if (existingUser) {
    const errors = { email: ['Email already registered'] };
    throw new ApiError(HTTP_STATUS.CONFLICT, JSON.stringify({ errors }), true, 'VALIDATION_ERROR');
  }

  const hashedPassword = await hashPassword(data.password);

  const user = await createUser({
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    password: hashedPassword,
    phone: data.phone,
    role: data.role || UserRole.CUSTOMER,
  });

  const accessToken = generateAccessToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  const refreshToken = generateRefreshToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  await updateRefreshToken(user.id, refreshToken);

  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  };
};

export const login = async (data: LoginDto): Promise<AuthResponse> => {
  const user = await findUserByEmail(data.email)
  console.log(user);
  if (user === null) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid credentials');
  }

  if (!user.isActive) {
    throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Account is deactivated');
  }

  const isPasswordValid = await comparePassword(data.password, user.password);
  if (!isPasswordValid) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid credentials');
  }

  const accessToken = generateAccessToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  const refreshToken = generateRefreshToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  await updateRefreshToken(user.id, refreshToken);

  return {
    user: sanitizeUser(user),
    accessToken,
    refreshToken,
  };
};

export const logout = async (userId: number): Promise<void> => {
  await updateRefreshToken(userId, null);
};

export const refreshToken = async (
  refreshToken: string,
): Promise<{ accessToken: string; refreshToken: string }> => {
  const payload = verifyRefreshToken(refreshToken);

  const user = await findUserByRefreshToken(refreshToken);
  if (!user) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid refresh token');
  }

  if (!user.isActive) {
    throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Account is deactivated');
  }

  const newAccessToken = generateAccessToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  const newRefreshToken = generateRefreshToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  await updateRefreshToken(user.id, newRefreshToken);

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
};

export const getCurrentUser = async (userId: number): Promise<UserResponse> => {
  const user = await findUserById(userId);
  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User not found');
  }

  return sanitizeUser(user);
};

export const changePassword = async (
  userId: number,
  data: ChangePasswordDto,
): Promise<void> => {
  const user = await findUserById(userId);
  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User not found');
  }

  const isPasswordValid = await comparePassword(
    data.oldPassword,
    user.password,
  );
  if (!isPasswordValid) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid old password');
  }

  const hashedNewPassword = await hashPassword(data.newPassword);

  await updatePassword(userId, hashedNewPassword);
};

export const forgotPassword = async (email: string): Promise<void> => {
  const user = await findUserByEmail(email);
  if (!user) {
    const errors = { email: ['Email does not exist in our system'] };
    throw new ApiError(HTTP_STATUS.NOT_FOUND, JSON.stringify({ errors }), true, 'VALIDATION_ERROR');
  }

  const resetToken = generateResetToken();
  const hashedResetToken = await hashResetToken(resetToken);
  const resetTokenExpiresAt = new Date(Date.now() + 15 * 60 * 1000);

  await setResetToken(user.id, hashedResetToken, resetTokenExpiresAt);

  console.log('Password reset token:', resetToken);
  console.log('Reset token expires at:', resetTokenExpiresAt);
};

export const resetPassword = async (
  token: string,
  newPassword: string,
): Promise<void> => {
  const hashedToken = await hashResetToken(token);

  const user = await findUserByResetToken(hashedToken);
  if (!user) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'Invalid or expired reset token',
    );
  }

  const isTokenValid = await verifyResetToken(token, user.resetToken!);
  if (!isTokenValid) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid reset token');
  }

  // const hashedNewPassword = await hashPassword(newPassword);

  await updatePassword(user.id, newPassword);
  await clearResetToken(user.id);
};

export const updateUserRole = async (
  userId: number,
  data: UpdateUserRoleDto,
): Promise<UserResponse> => {
  const user = await findUserById(userId);
  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User not found');
  }

  const updatedUser = await updateUser(userId, { role: data.role });

  return sanitizeUser(updatedUser);
};

export const getAllUsersService = async (options: {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
}) => {
  const result = await findAllUsers({
    page: options.page,
    limit: options.limit,
    search: options.search,
    role: options.role as any,
  });

  return {
    users: result.users.map((user: any) => ({
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
      isVerified: user.isVerified,
      isActive: user.isActive,
      orderCount: user._count.orders,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    })),
    pagination: result.pagination,
  };
};

export const updateUserAdminService = async (
  userId: number,
  data: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    role?: string;
    isActive?: boolean;
    isVerified?: boolean;
  },
): Promise<UserResponse> => {
  const user = await findUserById(userId);
  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User not found');
  }

  const updateData: any = {};
  if (data.firstName !== undefined) updateData.firstName = data.firstName;
  if (data.lastName !== undefined) updateData.lastName = data.lastName;
  if (data.email !== undefined) updateData.email = data.email;
  if (data.phone !== undefined) updateData.phone = data.phone;
  if (data.role !== undefined) updateData.role = data.role;
  if (data.isActive !== undefined) updateData.isActive = data.isActive;
  if (data.isVerified !== undefined) updateData.isVerified = data.isVerified;

  const updatedUser = await updateUser(userId, updateData);

  return sanitizeUser(updatedUser);
};

export const deleteUserAdminService = async (userId: number): Promise<void> => {
  const user = await findUserById(userId);
  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User not found');
  }

  if (user.role === 'ADMIN') {
    throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Cannot delete admin users');
  }

  await deleteUser(userId);
};

export const createCustomerAdminService = async (data: {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
  role?: 'ADMIN' | 'CUSTOMER';
}): Promise<UserResponse> => {
  const existingUser = await findUserByEmail(data.email);
  if (existingUser) {
    throw new ApiError(HTTP_STATUS.CONFLICT, 'Email already exists');
  }

  const hashedPassword = await hashPassword(data.password);

  const newUser = await createUser({
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    phone: data.phone,
    password: hashedPassword,
    role: data.role || 'CUSTOMER',
    isVerified: true, // Admin-created users are auto-verified
    isActive: true,
  });

  return sanitizeUser(newUser);
};

const sanitizeUser = (user: any): UserResponse => {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    avatar: user.avatar,
    isVerified: user.isVerified,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};
