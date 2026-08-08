import { Router } from 'express';

import { createUploadMiddleware } from '../middleware/upload.middleware.js';

import {
  deleteImage,
  reorderImages,
  setPrimaryImage,
  uploadImages,
} from '../controllers/product.controller.js';

const router = Router();

const upload = createUploadMiddleware('products');

router.post(
  '/:productId/images',
  upload.array('images', 10),
  uploadImages,
);

router.delete(
  '/images/:imageId',
  deleteImage,
);

router.patch(
  '/images/:imageId/primary',
  setPrimaryImage,
);

router.patch(
  '/:productId/images/order',
  reorderImages,
);

export { router as productImageRouter };