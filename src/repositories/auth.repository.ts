import { prisma } from '../database/prisma.js';
import { Prisma } from '../generated/client/index.js';
import { ApiError } from '../utils/ApiError.js';
import { HTTP_STATUS } from '../shared/httpStatus.js';
import { UserRole } from '../dto/auth.dto.js';

export const findUserByEmail = async (email: string) => {
  return prisma.user.findUnique({
    where: { email },
  });
};

export const findUserById = async (id: number) => {
  return prisma.user.findUnique({
    where: { id },
  });
};

export const findUserByRefreshToken = async (refreshToken: string) => {
  return prisma.user.findUnique({
    where: { refreshToken },
  });
};

export const findUserByResetToken = async (resetToken: string) => {
  return prisma.user.findFirst({
    where: {
      resetToken,
      resetTokenExpiresAt: {
        gt: new Date(),
      },
    },
  });
};

export const createUser = async (data: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
  role?: UserRole;
  isVerified?: boolean;
  isActive?: boolean;
}) => {
  try {
    return await prisma.user.create({
      data,
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new ApiError(HTTP_STATUS.CONFLICT, 'Email already exists');
      }
    }
    throw error;
  }
};

export const updateUser = async (id: number, data: Prisma.UserUpdateInput) => {
  try {
    return await prisma.user.update({
      where: { id },
      data,
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User not found');
      }
    }
    throw error;
  }
};

export const updateRefreshToken = async (userId: number, refreshToken: string | null) => {
  return prisma.user.update({
    where: { id: userId },
    data: { refreshToken },
  });
};

export const updatePassword = async (userId: number, newPassword: string) => {
  return prisma.user.update({
    where: { id: userId },
    data: {
      password: newPassword,
      refreshToken: null,
    },
  });
};

export const setResetToken = async (userId: number, token: string, expiresAt: Date) => {
  return prisma.user.update({
    where: { id: userId },
    data: {
      resetToken: token,
      resetTokenExpiresAt: expiresAt,
    },
  });
};

export const clearResetToken = async (userId: number) => {
  return prisma.user.update({
    where: { id: userId },
    data: {
      resetToken: null,
      resetTokenExpiresAt: null,
    },
  });
};

export const deleteUser = async (id: number) => {
  try {
    return await prisma.user.delete({
      where: { id },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User not found');
      }
    }
    throw error;
  }
};

export const findAllUsers = async (options: {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole;
}) => {
  const { page = 1, limit = 10, search, role } = options;
  const skip = (page - 1) * limit;

  const where: Prisma.UserWhereInput = {};

  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (role) {
    where.role = role;
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        role: true,
        avatar: true,
        isVerified: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            orders: true,
          },
        },
      },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};
