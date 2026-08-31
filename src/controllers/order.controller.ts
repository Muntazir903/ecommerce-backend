import { Request, Response } from 'express';
import { asyncHandler } from '../utils/async-handler.js';
import {
  createOrderService,
  getOrderByIdService,
  getOrderByOrderNumberService,
  getUserOrdersService,
  getAllOrdersService,
  updateOrderService,
  deleteOrderService,
  createOrderAdminService,
} from '../services/order.service.js';
import {
  CreateOrderDto,
  UpdateOrderDto,
  OrderQueryDto,
} from '../dto/order.dto.js';
import { HTTP_STATUS } from '../shared/httpStatus.js';

export const createOrderController = asyncHandler(
  async (req: Request<{}, {}, CreateOrderDto>, res: Response) => {
    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const order = await createOrderService(userId, req.body);

    return res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Order created successfully',
      data: order,
    });
  },
);

export const getOrderByIdController = asyncHandler(
  async (req: Request<{ orderId: string }>, res: Response) => {
    const orderId = parseInt(req.params.orderId, 10);
    const userId = (req as any).user?.userId;
    const userRole = (req as any).user?.role;

    if (!userId || !userRole) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const order = await getOrderByIdService(orderId, userId, userRole);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: order,
    });
  },
);

export const getOrderByOrderNumberController = asyncHandler(
  async (req: Request<{ orderNumber: string }>, res: Response) => {
    const orderNumber = req.params.orderNumber;
    const userId = (req as any).user?.userId;
    const userRole = (req as any).user?.role;

    if (!userId || !userRole) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const order = await getOrderByOrderNumberService(orderNumber, userId, userRole);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: order,
    });
  },
);

export const getUserOrdersController = asyncHandler(
  async (req: Request<{}, {}, {}, OrderQueryDto>, res: Response) => {
    const userId = (req as any).user?.userId;
    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const query: OrderQueryDto = {
      page: req.query.page ? parseInt(String(req.query.page), 10) : undefined,
      limit: req.query.limit ? parseInt(String(req.query.limit), 10) : undefined,
      paymentStatus: req.query.paymentStatus as any,
      orderStatus: req.query.orderStatus as any,
      paymentMethod: req.query.paymentMethod as any,
      search: req.query.search as string,
      sortBy: req.query.sortBy as any,
      sortOrder: req.query.sortOrder as any,
    };

    const result = await getUserOrdersService(userId, query);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result,
    });
  },
);

export const getAllOrdersController = asyncHandler(
  async (req: Request<{}, {}, {}, OrderQueryDto>, res: Response) => {
    const userRole = (req as any).user?.role;
    if (userRole !== 'ADMIN') {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: 'Only admins can view all orders',
      });
    }

    const query: OrderQueryDto = {
      page: req.query.page ? parseInt(String(req.query.page), 10) : undefined,
      limit: req.query.limit ? parseInt(String(req.query.limit), 10) : undefined,
      paymentStatus: req.query.paymentStatus as any,
      orderStatus: req.query.orderStatus as any,
      paymentMethod: req.query.paymentMethod as any,
      search: req.query.search as string,
      sortBy: req.query.sortBy as any,
      sortOrder: req.query.sortOrder as any,
    };

    const result = await getAllOrdersService(query);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: result,
    });
  },
);

export const updateOrderController = asyncHandler(
  async (
    req: Request<{ orderId: string }, {}, UpdateOrderDto>,
    res: Response,
  ) => {
    const orderId = parseInt(req.params.orderId, 10);
    const userRole = (req as any).user?.role;

    if (!userRole) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const order = await updateOrderService(orderId, req.body, userRole);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Order updated successfully',
      data: order,
    });
  },
);

export const deleteOrderController = asyncHandler(
  async (req: Request<{ orderId: string }>, res: Response) => {
    const orderId = parseInt(req.params.orderId, 10);
    const userRole = (req as any).user?.role;

    if (!userRole) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    await deleteOrderService(orderId);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Order deleted successfully',
    });
  },
);

export const createOrderAdminController = asyncHandler(
  async (req: Request<{}, {}, any>, res: Response) => {
    const userRole = (req as any).user?.role;
    if (userRole !== 'ADMIN') {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: 'Only admins can create orders',
      });
    }

    const order = await createOrderAdminService(req.body);

    return res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Order created successfully',
      data: order,
    });
  },
);
