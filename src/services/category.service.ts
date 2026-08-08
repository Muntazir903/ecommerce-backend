import { prisma } from '../database/prisma.js';

import {
  CreateCategoryDto,
  UpdateCategoryDto,
} from '../dto/category.dto.js';

const getAll = async () => {
  return prisma.category.findMany({
    orderBy: {
      name: 'asc',
    },
  });
};

const getById = async (id: number) => {
  return prisma.category.findUnique({
    where: { id },

    include: {
      products: true,
    },
  });
};

const create = async (dto: CreateCategoryDto) => {
  return prisma.category.create({
    data: dto,
  });
};

const update = async (
  id: number,
  dto: UpdateCategoryDto,
) => {
  return prisma.category.update({
    where: { id },
    data: dto,
  });
};

const remove = async (id: number) => {
  return prisma.category.delete({
    where: { id },
  });
};

export const categoryService = {
  getAll,
  getById,
  create,
  update,
  remove,
};