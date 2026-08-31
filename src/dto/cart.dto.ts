export interface AddToCartDto {
  productId: number;
  quantity: number;
}

export interface UpdateCartItemDto {
  quantity: number;
}

export interface CartResponse {
  id: number;
  userId: number;
  items: CartItemResponse[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CartItemResponse {
  id: number;
  cartId: number;
  productId: number;
  quantity: number;
  product: {
    id: number;
    title: string;
    sku: string;
    slug: string;
    price: number;
    stock: number;
    images: Array<{
      id: number;
      url: string;
      isPrimary: boolean;
    }>;
  };
}

export interface CartSummary {
  items: CartItemResponse[];
  totalItems: number;
  totalPrice: number;
}
