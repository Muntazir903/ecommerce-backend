import { Router } from 'express';
import { auth } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/authorize.middleware.js';
import {
  createOrderController,
  getOrderByIdController,
  getOrderByOrderNumberController,
  getUserOrdersController,
  getAllOrdersController,
  updateOrderController,
  deleteOrderController,
  createOrderAdminController,
} from '../controllers/order.controller.js';
import { validateCreateOrder, validateUpdateOrder } from '../validators/order.validator.js';

const router = Router();

// All order routes require authentication
router.use(auth);

// Create a new order (authenticated users)
router.post('/', createOrderController);

// Get current user's orders
router.get('/my-orders', getUserOrdersController);

// Get all orders (admin only)
router.get('/all', authorize('ADMIN'), getAllOrdersController);

// Create order (admin only)
router.post('/admin', authorize('ADMIN'), createOrderAdminController);

// Get order by ID
router.get('/:orderId', getOrderByIdController);

// Get order by order number
router.get('/number/:orderNumber', getOrderByOrderNumberController);

// Update order (admin only)
router.patch('/:orderId', authorize('ADMIN'), updateOrderController);

// Delete order (admin only)
router.delete('/:orderId', authorize('ADMIN'), deleteOrderController);

export { router as orderRouter };
