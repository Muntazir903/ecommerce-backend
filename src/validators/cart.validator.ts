import { ApiError } from '../utils/ApiError.js';
import { HTTP_STATUS } from '../shared/httpStatus.js';
import { AddToCartDto, UpdateCartItemDto } from '../dto/cart.dto.js';
import { prisma } from '../database/prisma.js';

export const validateNumber = (value: any, fieldName: string): void => {
  if (typeof value !== 'number' || isNaN(value)) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `${fieldName} must be a number`
    );
  }
};

export const validateAddToCart = async (data: AddToCartDto): Promise<void> => {
  const errors: Record<string, string[]> = {};

  // Type validation
  validateNumber(data.productId, 'Product ID');
  validateNumber(data.quantity, 'Quantity');

  // Product ID validation
  if (data.productId <= 0) {
    errors.productId = errors.productId || [];
    errors.productId.push('Product ID must be greater than 0');
  }

  // Check if product exists
  const product = await prisma.product.findUnique({
    where: { id: data.productId }
  });

  if (!product) {
    errors.productId = errors.productId || [];
    errors.productId.push('Product not found');
  }

  // Check if product is active
  if (product && product.status !== 'ACTIVE') {
    errors.productId = errors.productId || [];
    errors.productId.push('Product is not available for purchase');
  }

  // Quantity validation
  if (data.quantity <= 0) {
    errors.quantity = errors.quantity || [];
    errors.quantity.push('Quantity must be greater than 0');
  }

  if (data.quantity > 100) {
    errors.quantity = errors.quantity || [];
    errors.quantity.push('Quantity cannot exceed 100 items');
  }

  // Check stock availability
  if (product && data.quantity > product.stock) {
    errors.quantity = errors.quantity || [];
    errors.quantity.push(`Only ${product.stock} items available in stock`);
  }

  if (Object.keys(errors).length > 0) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, JSON.stringify({ errors }), true, 'VALIDATION_ERROR');
  }
};

export const validateUpdateCartItem = async (data: UpdateCartItemDto): Promise<void> => {
  const errors: Record<string, string[]> = {};

  // Type validation
  validateNumber(data.quantity, 'Quantity');

  // Quantity validation
  if (data.quantity <= 0) {
    errors.quantity = errors.quantity || [];
    errors.quantity.push('Quantity must be greater than 0');
  }

  if (data.quantity > 100) {
    errors.quantity = errors.quantity || [];
    errors.quantity.push('Quantity cannot exceed 100 items');
  }

  if (Object.keys(errors).length > 0) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, JSON.stringify({ errors }), true, 'VALIDATION_ERROR');
  }
};
