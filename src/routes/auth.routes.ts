import { Router } from 'express';
import {
  registerController,
  loginController,
  logoutController,
  refreshTokenController,
  getCurrentUserController,
  changePasswordController,
  forgotPasswordController,
  resetPasswordController,
  updateUserRoleController,
  getAllUsersController,
  updateUserAdminController,
  deleteUserAdminController,
  createCustomerAdminController,
} from '../controllers/auth.controller.js';
import { auth } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/authorize.middleware.js';

const router = Router();

router.post('/register', registerController);

router.post('/login', loginController);

router.post('/refresh-token', refreshTokenController);

router.post('/forgot-password', forgotPasswordController);

router.post('/reset-password', resetPasswordController);

router.post('/logout', auth, logoutController);

router.get('/me', auth, getCurrentUserController);

router.patch('/change-password', auth, changePasswordController);

router.patch(
  '/users/:userId/role',
  auth,
  authorize('ADMIN'),
  updateUserRoleController,
);

// Admin user management endpoints
router.get('/users', auth, authorize('ADMIN'), getAllUsersController);
router.post('/users', auth, authorize('ADMIN'), createCustomerAdminController);
router.patch('/users/:userId', auth, authorize('ADMIN'), updateUserAdminController);
router.delete('/users/:userId', auth, authorize('ADMIN'), deleteUserAdminController);

export { router as authRouter };
