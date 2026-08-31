import { prisma } from '../database/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { HTTP_STATUS } from '../shared/httpStatus.js';

const getAll = async () => {
  const banners = await prisma.banner.findMany({
    where: {
      isActive: true,
    },
    orderBy: {
      createdAt: 'asc',
    },
  });

  return banners;
};

const getById = async (id: string) => {
  const banner = await prisma.banner.findUnique({
    where: {
      id,
    },
  });

  if (!banner) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Banner not found');
  }

  return banner;
};

const create = async (data: any) => {
  return prisma.banner.create({
    data,
  });
};

const update = async (id: string, data: any) => {
  try {
    return await prisma.banner.update({
      where: {
        id,
      },
      data,
    });
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      'code' in error &&
      error.code === 'P2025'
    ) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Banner not found');
    }
    throw error;
  }
};

const remove = async (id: string) => {
  try {
    return await prisma.banner.delete({
      where: {
        id,
      },
    });
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      'code' in error &&
      error.code === 'P2025'
    ) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Banner not found');
    }
    throw error;
  }
};

export const bannerService = {
  getAll,
  getById,
  create,
  update,
  remove,
};
