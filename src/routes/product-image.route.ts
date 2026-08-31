import { Router } from 'express';

import { createUploadMiddleware } from '../middleware/upload.middleware.js';

import {
  deleteImage,
  reorderImages,
  setPrimaryImage,
  uploadImages,
} from '../controllers/product.controller.js';
import { auth } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/authorize.middleware.js';

const router = Router();

const upload = createUploadMiddleware('products');

router.post(
  '/:productId/images',
  auth,
  authorize('ADMIN'),
  upload.array('images', 10),
  uploadImages,
);

router.delete(
  '/images/:imageId',
  auth,
  authorize('ADMIN'),
  deleteImage,
);

router.patch(
  '/images/:imageId/primary',
  auth,
  authorize('ADMIN'),
  setPrimaryImage,
);

router.patch(
  '/:productId/images/order',
  auth,
  authorize('ADMIN'),
  reorderImages,
);

export { router as productImageRouter };