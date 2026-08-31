import { Request, Response } from 'express';
import { asyncHandler } from '../utils/async-handler.js';
import {
  getCartService,
  addToCartService,
  updateCartItemService,
  removeFromCartService,
  clearCartService,
  getCartSummaryService,
} from '../services/cart.service.js';
import { AddToCartDto, UpdateCartItemDto } from '../dto/cart.dto.js';
import { HTTP_STATUS } from '../shared/httpStatus.js';

export const getCartController = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const cart = await getCartService(userId);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: cart,
    });
  },
);

export const addToCartController = asyncHandler(
  async (req: Request<{}, {}, AddToCartDto>, res: Response) => {
    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const cart = await addToCartService(userId, req.body);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Item added to cart',
      data: cart,
    });
  },
);

export const updateCartItemController = asyncHandler(
  async (
    req: Request<{ cartItemId: string }, {}, UpdateCartItemDto>,
    res: Response,
  ) => {
    const userId = (req as any).user?.userId;
    const cartItemId = parseInt(req.params.cartItemId, 10);

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const cart = await updateCartItemService(userId, cartItemId, req.body);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Cart item updated',
      data: cart,
    });
  },
);

export const removeFromCartController = asyncHandler(
  async (req: Request<{ cartItemId: string }>, res: Response) => {
    const userId = (req as any).user?.userId;
    const cartItemId = parseInt(req.params.cartItemId, 10);

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const cart = await removeFromCartService(userId, cartItemId);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Item removed from cart',
      data: cart,
    });
  },
);

export const clearCartController = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const cart = await clearCartService(userId);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Cart cleared',
      data: cart,
    });
  },
);

export const getCartSummaryController = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const summary = await getCartSummaryService(userId);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: summary,
    });
  },
);
