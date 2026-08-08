import { Request, Response } from 'express';

import { asyncHandler } from '../utils/async-handler.js'

import { categoryService } from '../services/category.service.js';

import {
  CreateCategoryDto,
  UpdateCategoryDto,
} from '../dto/category.dto.js';

export const getAll = asyncHandler(
  async (_req: Request, res: Response) => {
    const categories = await categoryService.getAll();

    return res.status(200).json({
      success: true,
      data: categories,
    });
  },
);

export const getById = asyncHandler(
  async (
    req: Request<{ id: number }>,
    res: Response,
  ) => {
    const id = Number(req.params.id);
    const category = await categoryService.getById(
      id,
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: category,
    });
  },
);

export const create = asyncHandler(
  async (
    req: Request<{}, {}, CreateCategoryDto>,
    res: Response,
  ) => {
    const category = await categoryService.create(req.body);

    return res.status(201).json({
      success: true,
      data: category,
    });
  },
);

export const update = asyncHandler(
  async (
    req: Request<
      { id: number },
      {},
      UpdateCategoryDto
    >,
    res: Response,
  ) => {
    const id = Number(req.params.id);
    const category = await categoryService.update(
      id,
      req.body,
    );

    return res.status(200).json({
      success: true,
      data: category,
    });
  },
);

export const remove = asyncHandler(
  async (
    req: Request<{ id: number }>,
    res: Response,
  ) => {
    const id = Number(req.params.id);
    await categoryService.remove(id);

    return res.sendStatus(204);
  },
);