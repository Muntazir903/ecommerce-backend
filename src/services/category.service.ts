import { prisma } from '../database/prisma.js';
import { Prisma } from '../generated/client/index.js';
import { ApiError } from '../utils/ApiError.js';
import { HTTP_STATUS } from '../shared/httpStatus.js';

import {
  CreateCategoryDto,
  UpdateCategoryDto,
} from '../dto/category.dto.js';

import fs from 'node:fs/promises';
import path from 'node:path';

const getAll = async () => {
  return prisma.category.findMany({
    orderBy: {
      name: 'asc',
    },
    include: {
      image: true,
    },
  });
};

const getById = async (id: number) => {
  const category = await prisma.category.findUnique({
    where: { id },

    include: {
      products: true,
      image: true,
    },
  });

  if (!category) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Category not found');
  }

  return category;
};

const create = async (dto: CreateCategoryDto) => {
  return prisma.category.create({
    data: dto,
    include: {
      image: true,
    },
  });
};

const update = async (
  id: number,
  dto: UpdateCategoryDto,
) => {
  try {
    return await prisma.category.update({
      where: { id },
      data: dto,
      include: {
        image: true,
      },
    });
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Category not found');
    }
    throw error;
  }
};

const remove = async (id: number) => {
  return prisma.category.delete({
    where: { id },
  });
};

// ==================== CATEGORY IMAGE SERVICE ====================

const uploadImage = async (
  categoryId: number,
  file: Express.Multer.File,
) => {
  if (!file) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'No image file provided');
  }

  const category = await prisma.category.findUnique({
    where: {
      id: categoryId,
    },
  });

  if (!category) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Category not found');
  }

  // Check if category already has an image and delete it
  const existingImage = await prisma.categoryImage.findUnique({
    where: {
      categoryId,
    },
  });

  if (existingImage) {
    // Delete old file
    const oldFilePath = path.join(process.cwd(), 'uploads', existingImage.filename);
    try {
      await fs.unlink(oldFilePath);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        console.warn(`File not found, skipping deletion: ${oldFilePath}`);
      } else {
        throw error;
      }
    }

    // Delete old database record
    await prisma.categoryImage.delete({
      where: {
        categoryId,
      },
    });
  }

  const relativePath = path.relative(
    path.join(process.cwd(), 'uploads'),
    file.path,
  );

  const image = await prisma.categoryImage.create({
    data: {
      categoryId,
      filename: file.filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      url: `/uploads/${relativePath.replaceAll('\\', '/')}`,
    },
  });

  return image;
};

const deleteImage = async (categoryId: number) => {
  const image = await prisma.categoryImage.findUnique({
    where: {
      categoryId,
    },
  });

  if (!image) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Image not found');
  }

  const filePath = path.join(process.cwd(), 'uploads', image.filename);

  try {
    await fs.unlink(filePath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      console.warn(`File not found, skipping deletion: ${filePath}`);
    } else {
      throw error;
    }
  }

  await prisma.categoryImage.delete({
    where: {
      categoryId,
    },
  });

  return image;
};

const updateImage = async (
  categoryId: number,
  file: Express.Multer.File,
) => {
  if (!file) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'No image file provided');
  }

  return uploadImage(categoryId, file);
};

export const categoryService = {
  getAll,
  getById,
  create,
  update,
  remove,
};

export const categoryImageService = {
  uploadImage,
  deleteImage,
  updateImage,
};