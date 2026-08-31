import { prisma } from '../database/prisma.js';
import { Prisma } from '../generated/client/index.js';
import { ApiError } from '../utils/ApiError.js';
import { HTTP_STATUS } from '../shared/httpStatus.js';

export const findCartByUserId = async (userId: number) => {
  return prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          product: {
            select: {
              id: true,
              title: true,
              sku: true,
              slug: true,
              price: true,
              stock: true,
              images: {
                where: { isPrimary: true },
                take: 1,
              },
            },
          },
        },
      },
    },
  });
};

export const createCart = async (userId: number) => {
  return prisma.cart.create({
    data: { userId },
  });
};

export const getOrCreateCart = async (userId: number) => {
  let cart = await findCartByUserId(userId);
  if (!cart) {
    cart = await createCart(userId);
  }
  return cart;
};

export const addCartItem = async (
  cartId: number,
  productId: number,
  quantity: number,
) => {
  try {
    return await prisma.cartItem.create({
      data: {
        cartId,
        productId,
        quantity,
      },
      include: {
        product: {
          select: {
            id: true,
            title: true,
            sku: true,
            slug: true,
            price: true,
            stock: true,
            images: {
              where: { isPrimary: true },
              take: 1,
            },
          },
        },
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        // Unique constraint violation - item already exists, update quantity
        return await prisma.cartItem.update({
          where: {
            cartId_productId: {
              cartId,
              productId,
            },
          },
          data: {
            quantity: {
              increment: quantity,
            },
          },
          include: {
            product: {
              select: {
                id: true,
                title: true,
                sku: true,
                slug: true,
                price: true,
                stock: true,
                images: {
                  where: { isPrimary: true },
                  take: 1,
                },
              },
            },
          },
        });
      }
      if (error.code === 'P2003') {
        throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid cart or product reference');
      }
    }
    throw error;
  }
};

export const updateCartItemQuantity = async (
  cartItemId: number,
  quantity: number,
) => {
  try {
    return await prisma.cartItem.update({
      where: { id: cartItemId },
      data: { quantity },
      include: {
        product: {
          select: {
            id: true,
            title: true,
            sku: true,
            slug: true,
            price: true,
            stock: true,
            images: {
              where: { isPrimary: true },
              take: 1,
            },
          },
        },
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Cart item not found');
      }
    }
    throw error;
  }
};

export const removeCartItem = async (cartItemId: number) => {
  try {
    return await prisma.cartItem.delete({
      where: { id: cartItemId },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Cart item not found');
      }
    }
    throw error;
  }
};

export const clearCart = async (cartId: number) => {
  return prisma.cartItem.deleteMany({
    where: { cartId },
  });
};

export const getCartItemByCartAndProduct = async (
  cartId: number,
  productId: number,
) => {
  return prisma.cartItem.findUnique({
    where: {
      cartId_productId: {
        cartId,
        productId,
      },
    },
    include: {
      product: {
        select: {
          id: true,
          title: true,
          sku: true,
          slug: true,
          price: true,
          stock: true,
          images: {
            where: { isPrimary: true },
            take: 1,
          },
        },
      },
    },
  });
};
