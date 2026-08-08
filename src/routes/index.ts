import { Router } from 'express';
import { productRouter } from './product.route.js';
import { categoryRouter } from './category.route.js';
import { productImageRouter } from './product-image.route.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json({ message: "Welcome to MegaMart API" });
});

router.use('/products', productRouter);
router.use('/products', productImageRouter);
router.use('/categories', categoryRouter);

export default router;