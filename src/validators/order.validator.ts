import { ApiError } from '../utils/ApiError.js';
import { HTTP_STATUS } from '../shared/httpStatus.js';
import {
  CreateOrderDto,
  UpdateOrderDto,
  PaymentMethod,
  PaymentStatus,
  OrderStatus,
} from '../dto/order.dto.js';

const VALID_PAYMENT_METHODS = ['CREDIT_CARD', 'DEBIT_CARD', 'PAYPAL', 'BANK_TRANSFER', 'CASH_ON_DELIVERY'];
const VALID_PAYMENT_STATUSES = ['PENDING', 'PAID', 'FAILED', 'REFUNDED'];
const VALID_ORDER_STATUSES = ['PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export const validateCreateOrder = (data: CreateOrderDto): void => {
  const errors: Record<string, string[]> = {};

  if (!data.items || !Array.isArray(data.items) || data.items.length === 0) {
    errors.items = errors.items || [];
    errors.items.push('Order must contain at least one item');
  } else {
    data.items.forEach((item, index) => {
      const prefix = `items[${index}]`;
      
      if (!item.productId || typeof item.productId !== 'number' || item.productId <= 0) {
        errors[`${prefix}.productId`] = errors[`${prefix}.productId`] || [];
        errors[`${prefix}.productId`].push('Valid product ID is required');
      }

      if (!item.quantity || typeof item.quantity !== 'number' || item.quantity <= 0) {
        errors[`${prefix}.quantity`] = errors[`${prefix}.quantity`] || [];
        errors[`${prefix}.quantity`].push('Quantity must be greater than 0');
      }
    });
  }


  if (!data.paymentMethod || !VALID_PAYMENT_METHODS.includes(data.paymentMethod)) {
    errors.paymentMethod = errors.paymentMethod || [];
    errors.paymentMethod.push(`Invalid payment method. Must be one of: ${VALID_PAYMENT_METHODS.join(', ')}`);
  }

  if (!data.shippingAddress || typeof data.shippingAddress !== 'string' || data.shippingAddress.trim().length < 10) {
    errors.shippingAddress = errors.shippingAddress || [];
    errors.shippingAddress.push('Shipping address must be at least 10 characters');
  }

  if (data.billingAddress && (typeof data.billingAddress !== 'string' || data.billingAddress.trim().length < 10)) {
    errors.billingAddress = errors.billingAddress || [];
    errors.billingAddress.push('Billing address must be at least 10 characters');
  }

  if (data.notes && typeof data.notes !== 'string') {
    errors.notes = errors.notes || [];
    errors.notes.push('Notes must be a string');
  }

  if (Object.keys(errors).length > 0) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, JSON.stringify({ errors }), true, 'VALIDATION_ERROR');
  }
};

export const validateUpdateOrder = (data: UpdateOrderDto): void => {
  const errors: Record<string, string[]> = {};

  if (data.paymentStatus && !VALID_PAYMENT_STATUSES.includes(data.paymentStatus)) {
    errors.paymentStatus = errors.paymentStatus || [];
    errors.paymentStatus.push(`Invalid payment status. Must be one of: ${VALID_PAYMENT_STATUSES.join(', ')}`);
  }

  if (data.orderStatus && !VALID_ORDER_STATUSES.includes(data.orderStatus)) {
    errors.orderStatus = errors.orderStatus || [];
    errors.orderStatus.push(`Invalid order status. Must be one of: ${VALID_ORDER_STATUSES.join(', ')}`);
  }

  if (data.notes !== undefined && typeof data.notes !== 'string') {
    errors.notes = errors.notes || [];
    errors.notes.push('Notes must be a string');
  }

  if (Object.keys(errors).length > 0) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, JSON.stringify({ errors }), true, 'VALIDATION_ERROR');
  }
};

export const validateOrderQuery = (query: any): void => {
  const errors: Record<string, string[]> = {};

  if (query.page !== undefined) {
    const page = parseInt(query.page, 10);
    if (isNaN(page) || page < 1) {
      errors.page = errors.page || [];
      errors.page.push('Page must be a positive number');
    }
  }

  if (query.limit !== undefined) {
    const limit = parseInt(query.limit, 10);
    if (isNaN(limit) || limit < 1 || limit > 100) {
      errors.limit = errors.limit || [];
      errors.limit.push('Limit must be between 1 and 100');
    }
  }

  if (query.paymentStatus && !VALID_PAYMENT_STATUSES.includes(query.paymentStatus)) {
    errors.paymentStatus = errors.paymentStatus || [];
    errors.paymentStatus.push(`Invalid payment status`);
  }

  if (query.orderStatus && !VALID_ORDER_STATUSES.includes(query.orderStatus)) {
    errors.orderStatus = errors.orderStatus || [];
    errors.orderStatus.push(`Invalid order status`);
  }

  if (query.paymentMethod && !VALID_PAYMENT_METHODS.includes(query.paymentMethod)) {
    errors.paymentMethod = errors.paymentMethod || [];
    errors.paymentMethod.push(`Invalid payment method`);
  }

  if (query.sortBy && !['createdAt', 'totalAmount', 'orderNumber'].includes(query.sortBy)) {
    errors.sortBy = errors.sortBy || [];
    errors.sortBy.push('Invalid sort field');
  }

  if (query.sortOrder && !['asc', 'desc'].includes(query.sortOrder)) {
    errors.sortOrder = errors.sortOrder || [];
    errors.sortOrder.push('Sort order must be either asc or desc');
  }

  if (Object.keys(errors).length > 0) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, JSON.stringify({ errors }), true, 'VALIDATION_ERROR');
  }
};
