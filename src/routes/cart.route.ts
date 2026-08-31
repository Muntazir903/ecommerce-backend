import { Router } from 'express';
import { auth } from '../middleware/auth.middleware.js';
import {
  getCartController,
  addToCartController,
  updateCartItemController,
  removeFromCartController,
  clearCartController,
  getCartSummaryController,
} from '../controllers/cart.controller.js';

const router = Router();

// All cart routes require authentication
router.use(auth);

// Get user's cart
router.get('/', getCartController);

// Add item to cart
router.post('/', addToCartController);

// Update cart item quantity
router.patch('/:cartItemId', updateCartItemController);

// Remove item from cart
router.delete('/:cartItemId', removeFromCartController);

// Clear entire cart
router.delete('/clear/all', clearCartController);

// Get cart summary
router.get('/summary', getCartSummaryController);

export default router;
