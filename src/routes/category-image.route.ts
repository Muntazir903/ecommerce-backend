import { Router } from 'express';
import {
  uploadImage,
  deleteImage,
  updateImage,
} from '../controllers/category.controller.js';
import { createUploadMiddleware } from '../middleware/upload.middleware.js';
import { auth } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/authorize.middleware.js';

const router = Router();

const upload = createUploadMiddleware('categories');

router.post('/:categoryId/image', auth, authorize('ADMIN'), upload.single('image'), uploadImage);

router.delete('/:categoryId/image', auth, authorize('ADMIN'), deleteImage);

router.patch('/:categoryId/image', auth, authorize('ADMIN'), upload.single('image'), updateImage);

export { router as categoryImageRouter };
