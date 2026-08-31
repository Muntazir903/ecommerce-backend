import {
  createOrder,
  findOrderById,
  findOrderByOrderNumber,
  findOrdersByUserId,
  findAllOrders,
  updateOrder,
  deleteOrder,
  generateOrderNumber,
} from '../repositories/order.repository.js';
import { findCartByUserId, clearCart } from '../repositories/cart.repository.js';
import { findUserById } from '../repositories/auth.repository.js';
import { prisma } from '../database/prisma.js';
import { ApiError } from '../utils/ApiError.js';
import { HTTP_STATUS } from '../shared/httpStatus.js';
import {
  CreateOrderDto,
  UpdateOrderDto,
  OrderQueryDto,
  OrderResponse,
  OrderListResponse,
} from '../dto/order.dto.js';

export const createOrderService = async (
  userId: number,
  data: CreateOrderDto,
): Promise<OrderResponse> => {
  const user = await findUserById(userId);
  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User not found');
  }

  if (!user.isActive) {
    throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Account is deactivated');
  }

  if (data.items.length === 0) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Order must contain at least one item');
  }

  // Fetch product IDs and validate they exist
  const productIds = data.items.map((item) => item.productId);
  const products = await prisma.product.findMany({
    where: {
      id: { in: productIds },
      status: 'ACTIVE',
    },
    select: {
      id: true,
      price: true,
      stock: true,
    },
  });

  if (products.length !== productIds.length) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'One or more products are invalid or not available');
  }

  // Check stock availability
  for (const item of data.items) {
    const product = products.find((p) => p.id === item.productId);
    if (product && product.stock < item.quantity) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, `Insufficient stock for product ${product.id}`);
    }
  }

  // Calculate total amount from current product prices
  const itemsWithPricing = data.items.map((item) => {
    const product = products.find((p) => p.id === item.productId);
    const unitPrice = product!.price;
    const totalPrice = unitPrice * item.quantity;
    return {
      productId: item.productId,
      quantity: item.quantity,
      unitPrice,
      totalPrice,
    };
  });

  const totalAmount = itemsWithPricing.reduce((sum, item) => sum + item.totalPrice, 0);

  const orderNumber = await generateOrderNumber();

  const order = await createOrder({
    orderNumber,
    userId,
    totalAmount,
    paymentMethod: data.paymentMethod,
    shippingAddress: data.shippingAddress,
    billingAddress: data.billingAddress,
    notes: data.notes,
    items: itemsWithPricing,
  });

  for (const item of itemsWithPricing) {
    await prisma.product.update({
      where: { id: item.productId },
      data: {
        stock: {
          decrement: item.quantity,
        },
      },
    });
  }

  const cart = await findCartByUserId(userId);
  if (cart) {
    await clearCart(cart.id);
  }

  return mapOrderToResponse(order);
};

export const getOrderByIdService = async (
  orderId: number,
  userId: number,
  userRole: string,
): Promise<OrderResponse> => {
  const order = await findOrderById(orderId);
  if (!order) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Order not found');
  }

  if (userRole !== 'ADMIN' && order.userId !== userId) {
    throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Access denied to this order');
  }

  return mapOrderToResponse(order);
};

export const getOrderByOrderNumberService = async (
  orderNumber: string,
  userId: number,
  userRole: string,
): Promise<OrderResponse> => {
  const order = await findOrderByOrderNumber(orderNumber);
  if (!order) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Order not found');
  }

  if (userRole !== 'ADMIN' && order.userId !== userId) {
    throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Access denied to this order');
  }

  return mapOrderToResponse(order);
};

export const getUserOrdersService = async (
  userId: number,
  query: OrderQueryDto,
): Promise<OrderListResponse> => {
  const result = await findOrdersByUserId(userId, query);

  return {
    orders: result.orders.map(mapOrderToResponse),
    pagination: result.pagination,
  };
};

export const getAllOrdersService = async (
  query: OrderQueryDto,
): Promise<OrderListResponse> => {
  const result = await findAllOrders(query);

  return {
    orders: result.orders.map(mapOrderToResponse),
    pagination: result.pagination,
  };
};

export const updateOrderService = async (
  orderId: number,
  data: UpdateOrderDto,
  userRole: string,
): Promise<OrderResponse> => {
  if (userRole !== 'ADMIN') {
    throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Only admins can update orders');
  }

  const order = await findOrderById(orderId);
  if (!order) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Order not found');
  }

  const updatedOrder = await updateOrder(orderId, data);

  return mapOrderToResponse(updatedOrder);
};

export const deleteOrderService = async (
  orderId: number,
): Promise<void> => {
  const order = await findOrderById(orderId);
  if (!order) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Order not found');
  }

  await deleteOrder(orderId);
};

export const createOrderAdminService = async (
  data: {
    userId: number;
    items: Array<{ productId: number; quantity: number }>;
    shippingAddress: string;
    billingAddress?: string;
    paymentMethod: string;
    paymentStatus?: string;
    orderStatus?: string;
    notes?: string;
  },
): Promise<OrderResponse> => {
  const user = await findUserById(data.userId);
  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User not found');
  }

  if (!user.isActive) {
    throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Account is deactivated');
  }

  if (data.items.length === 0) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Order must contain at least one item');
  }

  const productIds = data.items.map((item) => item.productId);
  const products = await prisma.product.findMany({
    where: {
      id: { in: productIds },
      status: 'ACTIVE',
    },
    select: {
      id: true,
      price: true,
      stock: true,
    },
  });

  if (products.length !== productIds.length) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'One or more products not found');
  }

  let subtotal = 0;
  const orderItems = data.items.map((item) => {
    const product = products.find((p) => p.id === item.productId);
    if (!product) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, `Product ${item.productId} not found`);
    }

    if (product.stock < item.quantity) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, `Insufficient stock for product ${item.productId}`);
    }

    const unitPrice = product.price;
    const totalPrice = unitPrice * item.quantity;
    subtotal += totalPrice;

    return {
      productId: item.productId,
      quantity: item.quantity,
      unitPrice,
      totalPrice,
    };
  });

  const shipping = 10;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const orderNumber = await generateOrderNumber();

  const order = await createOrder({
    orderNumber,
    userId: data.userId,
    totalAmount: total,
    paymentMethod: data.paymentMethod as any,
    shippingAddress: data.shippingAddress,
    billingAddress: data.billingAddress,
    notes: data.notes,
    items: orderItems,
  });

  for (const item of orderItems) {
    await prisma.product.update({
      where: { id: item.productId },
      data: {
        stock: {
          decrement: item.quantity,
        },
      },
    });
  }

  return mapOrderToResponse(order);
};

const mapOrderToResponse = (order: any): OrderResponse => {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    userId: order.userId,
    totalAmount: order.totalAmount,
    currency: order.currency,
    paymentStatus: order.paymentStatus,
    orderStatus: order.orderStatus,
    paymentMethod: order.paymentMethod,
    shippingAddress: order.shippingAddress,
    billingAddress: order.billingAddress,
    notes: order.notes,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    items: order.items?.map((item: any) => ({
      id: item.id,
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      totalPrice: item.totalPrice,
      product: item.product
        ? {
            id: item.product.id,
            title: item.product.title,
            sku: item.product.sku,
            slug: item.product.slug,
            brand: item.product.brand,
            price: item.product.price,
            category: item.product.category
              ? {
                  id: item.product.category.id,
                  name: item.product.category.name,
                  slug: item.product.category.slug,
                }
              : undefined,
          }
        : undefined,
    })),
    customer: order.user
      ? {
          id: order.user.id,
          firstName: order.user.firstName,
          lastName: order.user.lastName,
          email: order.user.email,
        }
      : undefined,
  };
};
