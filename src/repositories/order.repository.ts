import { prisma } from '../database/prisma.js';
import { Prisma } from '../generated/client/index.js';
import { ApiError } from '../utils/ApiError.js';
import { HTTP_STATUS } from '../shared/httpStatus.js';
import { PaymentStatus, OrderStatus, PaymentMethod } from '../dto/order.dto.js';

export const createOrder = async (data: {
  orderNumber: string;
  userId: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  shippingAddress: string;
  billingAddress?: string;
  notes?: string;
  items: Array<{
    productId: number;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
  }>;
}) => {
  try {
    return await prisma.order.create({
      data: {
        orderNumber: data.orderNumber,
        userId: data.userId,
        totalAmount: data.totalAmount,
        paymentMethod: data.paymentMethod,
        shippingAddress: data.shippingAddress,
        billingAddress: data.billingAddress,
        notes: data.notes,
        items: {
          create: data.items,
        },
      },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
                sku: true,
                slug: true,
                brand: true,
                price: true,
                category: {
                  select: {
                    id: true,
                    name: true,
                    slug: true,
                  },
                },
              },
            },
          },
        },
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new ApiError(HTTP_STATUS.CONFLICT, 'Order number already exists');
      }
      if (error.code === 'P2003') {
        throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid user or product reference');
      }
    }
    throw error;
  }
};

export const findOrderById = async (id: number) => {
  return prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          product: {
            select: {
              id: true,
              title: true,
              sku: true,
              slug: true,
            },
          },
        },
      },
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
  });
};

export const findOrderByOrderNumber = async (orderNumber: string) => {
  return prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: {
        include: {
          product: {
            select: {
              id: true,
              title: true,
              sku: true,
              slug: true,
            },
          },
        },
      },
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
  });
};

export const findOrdersByUserId = async (
  userId: number,
  options: {
    page?: number;
    limit?: number;
    paymentStatus?: PaymentStatus;
    orderStatus?: OrderStatus;
    paymentMethod?: PaymentMethod;
    search?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  } = {},
) => {
  const page = options.page || 1;
  const limit = options.limit || 10;
  const skip = (page - 1) * limit;

  const where: Prisma.OrderWhereInput = {
    userId,
  };

  if (options.paymentStatus) {
    where.paymentStatus = options.paymentStatus;
  }

  if (options.orderStatus) {
    where.orderStatus = options.orderStatus;
  }

  if (options.paymentMethod) {
    where.paymentMethod = options.paymentMethod;
  }

  if (options.search) {
    where.OR = [
      { orderNumber: { contains: options.search, mode: 'insensitive' } },
    ];
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
                sku: true,
                slug: true,
                brand: true,
                price: true,
                category: {
                  select: {
                    id: true,
                    name: true,
                    slug: true,
                  },
                },
              },
            },
          },
        },
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
      skip,
      take: limit,
      orderBy: {
        [options.sortBy || 'createdAt']: options.sortOrder || 'desc',
      },
    }),
    prisma.order.count({ where }),
  ]);

  return {
    orders,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const findAllOrders = async (options: {
  page?: number;
  limit?: number;
  paymentStatus?: PaymentStatus;
  orderStatus?: OrderStatus;
  paymentMethod?: PaymentMethod;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
} = {}) => {
  const page = options.page || 1;
  const limit = options.limit || 10;
  const skip = (page - 1) * limit;

  const where: Prisma.OrderWhereInput = {};

  if (options.paymentStatus) {
    where.paymentStatus = options.paymentStatus;
  }

  if (options.orderStatus) {
    where.orderStatus = options.orderStatus;
  }

  if (options.paymentMethod) {
    where.paymentMethod = options.paymentMethod;
  }

  if (options.search) {
    where.OR = [
      { orderNumber: { contains: options.search, mode: 'insensitive' } },
      {
        user: {
          OR: [
            { firstName: { contains: options.search, mode: 'insensitive' } },
            { lastName: { contains: options.search, mode: 'insensitive' } },
            { email: { contains: options.search, mode: 'insensitive' } },
          ],
        },
      },
    ];
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
                sku: true,
                slug: true,
                brand: true,
                price: true,
                category: {
                  select: {
                    id: true,
                    name: true,
                    slug: true,
                  },
                },
              },
            },
          },
        },
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
      skip,
      take: limit,
      orderBy: {
        [options.sortBy || 'createdAt']: options.sortOrder || 'desc',
      },
    }),
    prisma.order.count({ where }),
  ]);

  return {
    orders,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const updateOrder = async (id: number, data: {
  paymentStatus?: PaymentStatus;
  orderStatus?: OrderStatus;
  notes?: string;
}) => {
  try {
    return await prisma.order.update({
      where: { id },
      data,
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
                sku: true,
                slug: true,
                brand: true,
                price: true,
                category: {
                  select: {
                    id: true,
                    name: true,
                    slug: true,
                  },
                },
              },
            },
          },
        },
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Order not found');
      }
    }
    throw error;
  }
};

export const deleteOrder = async (id: number) => {
  try {
    return await prisma.order.delete({
      where: { id },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Order not found');
      }
    }
    throw error;
  }
};

export const generateOrderNumber = async (): Promise<string> => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `ORD-${timestamp}-${random}`;
};
