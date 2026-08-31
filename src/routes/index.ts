import { Router } from 'express';
import { productRouter } from './product.route.js';
import { categoryRouter } from './category.route.js';
import { productImageRouter } from './product-image.route.js';
import { categoryImageRouter } from './category-image.route.js';
import { authRouter } from './auth.routes.js';
import { bannerRouter } from './banner.route.js';
import { orderRouter } from './order.route.js';
import cartRouter from './cart.route.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json({ message: "Welcome to MegaMart API" });
});

router.use('/auth', authRouter);
router.use('/products', productRouter);
router.use('/products', productImageRouter);
router.use('/categories', categoryRouter);
router.use('/categories', categoryImageRouter);
router.use('/banners', bannerRouter);
router.use('/orders', orderRouter);
router.use('/cart', cartRouter);

export default router;