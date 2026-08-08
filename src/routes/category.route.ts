import { Router } from 'express';

import {
  create,
  getAll,
  getById,
  remove,
  update,
} from '../controllers/category.controller.js';

const router = Router();

router.get('/', getAll);

router.get('/:id', getById);

router.post('/', create);

router.patch('/:id', update);

router.delete('/:id', remove);

export { router as categoryRouter };
