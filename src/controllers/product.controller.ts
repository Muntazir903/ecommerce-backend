import { Request, Response } from 'express';

import { asyncHandler } from '../utils/async-handler.js';
import { productService, productImageService } from '../services/product.service.js';

import {
  CreateProductDto,
  UpdateProductDto,
  ProductQueryDto,
} from '../dto/product.dto.js';


export const getAll = asyncHandler(
  async (
    req: Request<{}, {}, {}, ProductQueryDto>,
    res: Response,
  ) => {
    const products = await productService.getAll(req.query);

    return res.status(200).json({
      success: true,
      data: products,
    });
  },
);

export const getById = asyncHandler(
  async (
    req: Request<{ id: number }>,
    res: Response,
  ) => {
    const product = await productService.getById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: product,
    });
  },
);

export const create = asyncHandler(
  async (
    req: Request<{}, {}, CreateProductDto>,
    res: Response,
  ) => {
    console.log('Request body:', req.body);
    const product = await productService.create(req.body);

    return res.status(201).json({
      success: true,
      data: product,
    });
  },
);

export const update = asyncHandler(
  async (
    req: Request<{ id: number }, {}, UpdateProductDto>,
    res: Response,
  ) => {
    const product = await productService.update(
      req.params.id,
      req.body,
    );

    return res.status(200).json({
      success: true,
      data: product,
    });
  },
);

export const remove = asyncHandler(
  async (
    req: Request<{ id: number }>,
    res: Response,
  ) => {
    await productService.remove(req.params.id);

    return res.sendStatus(204);
  },
);

export const productController = {
  getAll,
  getById,
  create,
  update,
  remove,   
};


interface ReorderImagesBody {
  imageIds: string[];
}

export const uploadImages = asyncHandler(
  async (
    req: Request<{ productId: string }>,
    res: Response,
  ) => {
    console.log('[UPLOAD CONTROLLER] Starting image upload');
    console.log('[UPLOAD CONTROLLER] Product ID:', req.params.productId);
    const files = req.files as Express.Multer.File[];
    console.log('[UPLOAD CONTROLLER] Files received:', files?.length);
    console.log('[UPLOAD CONTROLLER] Files details:', files);

    const images = await productImageService.uploadImages(
      parseInt(req.params.productId),
      files,
    );

    console.log('[UPLOAD CONTROLLER] Upload completed successfully');
    return res.status(201).json({
      success: true,
      message: 'Images uploaded successfully.',
      data: images,
    });
  },
);

export const deleteImage = asyncHandler(
  async (
    req: Request<{ imageId: string }>,
    res: Response,
  ) => {
    await productImageService.deleteImage(
      parseInt(req.params.imageId),
    );

    return res.status(200).json({
      success: true,
      message: 'Image deleted successfully.',
    });
  },
);

export const setPrimaryImage = asyncHandler(
  async (
    req: Request<{ imageId: string }>,
    res: Response,
  ) => {
    await productImageService.setPrimaryImage(
      parseInt(req.params.imageId),
    );

    return res.status(200).json({
      success: true,
      message: 'Primary image updated successfully.',
    });
  },
);

export const reorderImages = asyncHandler(
  async (
    req: Request<
      { productId: string },
      {},
      ReorderImagesBody
    >,
    res: Response,
  ) => {
    const images =
      await productImageService.reorderImages(
        parseInt(req.params.productId),
        req.body.imageIds.map((id: string) => parseInt(id)),
      );

    return res.status(200).json({
      success: true,
      message: 'Images reordered successfully.',
      data: images,
    });
  },
);