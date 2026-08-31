import { PaymentStatus, OrderStatus, PaymentMethod } from '../generated/client/index.js';

export { PaymentStatus, OrderStatus, PaymentMethod };

export interface CreateOrderDto {
  items: OrderItemDto[];
  paymentMethod: PaymentMethod;
  shippingAddress: string;
  billingAddress?: string;
  notes?: string;
}

export interface OrderItemDto {
  productId: number;
  quantity: number;
}

export interface UpdateOrderDto {
  paymentStatus?: PaymentStatus;
  orderStatus?: OrderStatus;
  notes?: string;
}

export interface OrderQueryDto {
  page?: number;
  limit?: number;
  paymentStatus?: PaymentStatus;
  orderStatus?: OrderStatus;
  paymentMethod?: PaymentMethod;
  search?: string;
  sortBy?: 'createdAt' | 'totalAmount' | 'orderNumber';
  sortOrder?: 'asc' | 'desc';
}

export interface OrderResponse {
  id: number;
  orderNumber: string;
  userId: number;
  totalAmount: number;
  currency: string;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  paymentMethod: PaymentMethod;
  shippingAddress: string;
  billingAddress?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  items?: OrderItemResponse[];
  customer?: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
}

export interface OrderItemResponse {
  id: number;
  productId: number;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  product?: {
    id: number;
    title: string;
    sku: string;
    slug: string;
    brand: string;
    price: number;
    category?: {
      id: number;
      name: string;
      slug: string;
    };
  };
}

export interface OrderListResponse {
  orders: OrderResponse[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
