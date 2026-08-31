import { Request, Response } from 'express';

import { asyncHandler } from '../utils/async-handler.js';

import {
  categoryService,
  categoryImageService,
} from '../services/category.service.js';

import { CreateCategoryDto, UpdateCategoryDto } from '../dto/category.dto.js';
import { validateCreateCategory, validateUpdateCategory } from '../validators/category.validator.js';

export const getAll = asyncHandler(async (_req: Request, res: Response) => {
  const categories = await categoryService.getAll();

  return res.status(200).json({
    success: true,
    data: categories,
  });
});

export const getById = asyncHandler(
  async (req: Request<{ id: number }>, res: Response) => {
    const id = Number(req.params.id);
    const category = await categoryService.getById(id);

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
  async (req: Request<{}, {}, CreateCategoryDto>, res: Response) => {
    await validateCreateCategory(req.body);
    const category = await categoryService.create(req.body);

    return res.status(201).json({
      success: true,
      data: category,
    });
  },
);

export const update = asyncHandler(
  async (
    req: Request<any, {}, UpdateCategoryDto>,
    res: Response,
  ) => {
    const id = Number(req.params.id);
    await validateUpdateCategory(req.body, id);
    const category = await categoryService.update(id, req.body);

    return res.status(200).json({
      success: true,
      data: category,
    });
  },
);

export const remove = asyncHandler(
  async (req: Request<any>, res: Response) => {
    const id = Number(req.params.id);
    await categoryService.remove(id);

    return res.sendStatus(204);
  },
);

// ==================== CATEGORY IMAGE CONTROLLERS ====================

export const uploadImage = asyncHandler(
  async (req: Request<{ categoryId: string }>, res: Response) => {
    console.log('[CATEGORY UPLOAD CONTROLLER] Starting image upload');
    console.log(
      '[CATEGORY UPLOAD CONTROLLER] Category ID:',
      req.params.categoryId,
    );
    const file = req.file as Express.Multer.File;
    console.log('[CATEGORY UPLOAD CONTROLLER] File received:', file?.filename);

    const image = await categoryImageService.uploadImage(
      parseInt(req.params.categoryId),
      file,
    );

    console.log('[CATEGORY UPLOAD CONTROLLER] Upload completed successfully');
    return res.status(201).json({
      success: true,
      message: 'Category image uploaded successfully.',
      data: image,
    });
  },
);

export const deleteImage = asyncHandler(
  async (req: Request<{ categoryId: string }>, res: Response) => {
    await categoryImageService.deleteImage(parseInt(req.params.categoryId));

    return res.status(200).json({
      success: true,
      message: 'Category image deleted successfully.',
    });
  },
);

export const updateImage = asyncHandler(
  async (req: Request<{ categoryId: string }>, res: Response) => {
    const file = req.file as Express.Multer.File;
    const image = await categoryImageService.updateImage(
      parseInt(req.params.categoryId),
      file,
    );

    return res.status(200).json({
      success: true,
      message: 'Category image updated successfully.',
      data: image,
    });
  },
);
