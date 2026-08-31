import { Router } from 'express';

import {
  create,
  getAll,
  getById,
  remove,
  update,
} from '../controllers/category.controller.js';
import { auth } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/authorize.middleware.js';

const router = Router();

router.get('/', getAll);

router.get('/:id', getById);

router.post('/', auth, authorize('ADMIN'), create);

router.patch('/:id', auth, authorize('ADMIN'), update);

router.delete('/:id', auth, authorize('ADMIN'), remove);

export { router as categoryRouter };
