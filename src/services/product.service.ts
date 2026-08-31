import { Prisma } from '../generated/client/index.js';
import { prisma } from '../database/prisma.js';
import {
  CreateProductDto,
  UpdateProductDto,
  ProductQueryDto,
} from '../dto/product.dto.js';
import { ApiError } from '../utils/ApiError.js';
import { HTTP_STATUS } from '../shared/httpStatus.js';

import fs from 'node:fs/promises';
import path from 'node:path';

const buildWhereClause = (
  filters: ProductQueryDto,
): Prisma.ProductWhereInput => {
  const where: Prisma.ProductWhereInput = {};

  if (filters.search) {
    where.OR = [
      {
        title: {
          contains: filters.search,
          mode: 'insensitive',
        },
      },
      {
        sku: {
          contains: filters.search,
          mode: 'insensitive',
        },
      },
    ];
  }

  if (filters.categoryId) where.categoryId = filters.categoryId;

  if (filters.brand) where.brand = filters.brand;

  if (filters.status) where.status = filters.status;

  if (filters.featured !== undefined) where.featured = filters.featured;

  if (filters.flashSale !== undefined) where.flashSale = filters.flashSale;

  if (filters.bestSeller !== undefined) where.bestSeller = filters.bestSeller;

  if (filters.newArrival !== undefined) where.newArrival = filters.newArrival;

  if (filters.trending !== undefined) where.trending = filters.trending;

  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    where.price = {};

    if (filters.minPrice !== undefined) {
      where.price.gte = filters.minPrice;
    }

    if (filters.maxPrice !== undefined) {
      where.price.lte = filters.maxPrice;
    }
  }

  return where;
};

const buildOrderBy = (
  sort: ProductQueryDto['sort'],
): Prisma.ProductOrderByWithRelationInput => {
  switch (sort) {
    case 'oldest':
      return {
        createdAt: 'asc',
      };

    case 'price_asc':
      return {
        price: 'asc',
      };

    case 'price_desc':
      return {
        price: 'desc',
      };

    default:
      return {
        createdAt: 'desc',
      };
  }
};

const getAll = async (filters: ProductQueryDto = {}) => {
  const page = filters.page ?? 1;
  const limit = filters.limit ?? 100;

  const skip = (page - 1) * limit;

  const where = buildWhereClause(filters);

  const orderBy = buildOrderBy(filters.sort);

  const [products, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy,

      include: {
        category: true,
        images: {
          orderBy: {
            displayOrder: 'asc',
          },
        },
      },
    }),

    prisma.product.count({
      where,
    }),
  ]);

  return {
    data: products,

    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getById = async (id: number) => {
  const product = await prisma.product.findUnique({
    where: {
      id,
    },

    include: {
      category: true,
      images: {
        orderBy: {
          displayOrder: 'asc',
        },
      },
    },
  });

  if (!product) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Product not found');
  }

  return product;
};

const create = async (dto: CreateProductDto) => {
  return prisma.product.create({
    data: dto,

    include: {
      category: true,
      images: true,
    },
  });
};

const update = async (id: number, dto: UpdateProductDto) => {
  try {
    return await prisma.product.update({
      where: {
        id,
      },

      data: dto,

      include: {
        category: true,
        images: true,
      },
    });
  } catch (error: unknown) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Product not found');
    }
    throw error;
  }
};

const remove = async (id: number) => {
  return prisma.product.delete({
    where: {
      id,
    },
  });
};

export const productService = {
  getAll,
  getById,
  create,
  update,
  remove,
};

const uploadImages = async (
  productId: number,
  files: Express.Multer.File[],
) => {
  const product = await prisma.product.findUnique({
    where: {
      id: productId,
    },
  });

  if (!product) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Product not found');
  }

  const imageCount = await prisma.productImage.count({
    where: {
      productId,
    },
  });

  console.log('[UPLOAD SERVICE] Existing image count:', imageCount);

  console.log('[UPLOAD SERVICE] Starting database transaction');
  const images = await prisma.$transaction(
    files.map((file, index) => {
      const relativePath = path.relative(
        path.join(process.cwd(), 'uploads'),
        file.path,
      );

      console.log('[UPLOAD SERVICE] Processing file:', index, file.filename);
      console.log('[UPLOAD SERVICE] File path:', file.path);
      console.log('[UPLOAD SERVICE] Relative path:', relativePath);
      console.log(
        '[UPLOAD SERVICE] URL:',
        `/uploads/${relativePath.replaceAll('\\', '/')}`,
      );

      return prisma.productImage.create({
        data: {
          productId,

          filename: file.filename,

          originalName: file.originalname,

          mimeType: file.mimetype,

          size: file.size,

          url: `/uploads/${relativePath.replaceAll('\\', '/')}`,

          displayOrder: imageCount + index,

          isPrimary: imageCount === 0 && index === 0,
        },
      });
    }),
  );

  console.log(
    '[UPLOAD SERVICE] Transaction completed. Images created:',
    images.length,
  );
  return images;
};

const deleteImage = async (imageId: number) => {
  const image = await prisma.productImage.findUnique({
    where: {
      id: imageId,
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

  await prisma.productImage.delete({
    where: {
      id: imageId,
    },
  });

  return image;
};

const setPrimaryImage = async (imageId: number) => {
  const image = await prisma.productImage.findUnique({
    where: {
      id: imageId,
    },
  });

  if (!image) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Image not found');
  }

  await prisma.$transaction([
    prisma.productImage.updateMany({
      where: {
        productId: image.productId,
      },

      data: {
        isPrimary: false,
      },
    }),

    prisma.productImage.update({
      where: {
        id: imageId,
      },

      data: {
        isPrimary: true,
      },
    }),
  ]);
};

const reorderImages = async (productId: number, imageIds: number[]) => {
  await prisma.$transaction(
    imageIds.map((id, index) =>
      prisma.productImage.update({
        where: {
          id,
        },

        data: {
          displayOrder: index,
        },
      }),
    ),
  );

  return prisma.productImage.findMany({
    where: {
      productId,
    },

    orderBy: {
      displayOrder: 'asc',
    },
  });
};

export const productImageService = {
  uploadImages,
  deleteImage,
  setPrimaryImage,
  reorderImages,
};
