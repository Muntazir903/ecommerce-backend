import { Request, Response } from 'express';

import { asyncHandler } from '../utils/async-handler.js';
import { productService, productImageService } from '../services/product.service.js';

import {
  CreateProductDto,
  UpdateProductDto,
  ProductQueryDto,
} from '../dto/product.dto.js';
import { validateCreateProduct, validateUpdateProduct } from '../validators/product.validator.js';


export const getAll = asyncHandler(
  async (
    req: Request<{}, {}, {}, ProductQueryDto>,
    res: Response,
  ) => {
    const query: ProductQueryDto = {
      ...req.query,
      categoryId: req.query.categoryId ? parseInt(String(req.query.categoryId)) : undefined,
      limit: req.query.limit ? parseInt(String(req.query.limit)) : undefined,
      // Convert string boolean values to actual booleans
      featured: String(req.query.featured) === 'true' ? true : String(req.query.featured) === 'false' ? false : undefined,
      flashSale: String(req.query.flashSale) === 'true' ? true : String(req.query.flashSale) === 'false' ? false : undefined,
      bestSeller: String(req.query.bestSeller) === 'true' ? true : String(req.query.bestSeller) === 'false' ? false : undefined,
      newArrival: String(req.query.newArrival) === 'true' ? true : String(req.query.newArrival) === 'false' ? false : undefined,
      trending: String(req.query.trending) === 'true' ? true : String(req.query.trending) === 'false' ? false : undefined,
    };

    const products = await productService.getAll(query);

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
    await validateCreateProduct(req.body);
    const product = await productService.create(req.body);

    return res.status(201).json({
      success: true,
      data: product,
    });
  },
);

export const update = asyncHandler(
  async (
    req: Request<any, {}, UpdateProductDto>,
    res: Response,
  ) => {
    const id = Number(req.params.id);
    await validateUpdateProduct(req.body, id);
    const product = await productService.update(id, req.body);

    return res.status(200).json({
      success: true,
      data: product,
    });
  },
);

export const remove = asyncHandler(
  async (
    req: Request<any>,
    res: Response,
  ) => {
    const id = Number(req.params.id);
    await productService.remove(id);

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