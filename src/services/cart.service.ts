import {
  findCartByUserId,
  getOrCreateCart,
  addCartItem,
  updateCartItemQuantity,
  removeCartItem,
  clearCart,
  getCartItemByCartAndProduct,
} from '../repositories/cart.repository.js';
import { validateAddToCart, validateUpdateCartItem } from '../validators/cart.validator.js';
import { AddToCartDto, UpdateCartItemDto, CartResponse, CartSummary } from '../dto/cart.dto.js';
import { ApiError } from '../utils/ApiError.js';
import { HTTP_STATUS } from '../shared/httpStatus.js';

export const getCartService = async (userId: number): Promise<CartResponse> => {
  const cart = await getOrCreateCart(userId);
  return cart! as CartResponse;
};

export const addToCartService = async (
  userId: number,
  data: AddToCartDto,
): Promise<CartResponse> => {
  await validateAddToCart(data);

  const cart = await getOrCreateCart(userId);

  // Check if item already exists in cart
  const existingItem = await getCartItemByCartAndProduct(cart!.id, data.productId);

  if (existingItem) {
    // Update quantity if item exists
    const newQuantity = existingItem.quantity + data.quantity;
    const product = existingItem.product as any;
    
    if (newQuantity > product.stock) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        `Cannot add ${data.quantity} more items. Only ${product.stock} items available in stock.`,
      );
    }

    await updateCartItemQuantity(existingItem.id, newQuantity);
  } else {
    // Add new item to cart
    await addCartItem(cart!.id, data.productId, data.quantity);
  }

  // Return updated cart
  const updatedCart = await findCartByUserId(userId);
  return updatedCart! as CartResponse;
};

export const updateCartItemService = async (
  userId: number,
  cartItemId: number,
  data: UpdateCartItemDto,
): Promise<CartResponse> => {
  await validateUpdateCartItem(data);

  const cart = await findCartByUserId(userId);
  if (!cart) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Cart not found');
  }

  // Verify the cart item belongs to the user's cart
  const cartItem = cart.items.find((item) => item.id === cartItemId);
  if (!cartItem) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Cart item not found');
  }

  // Check stock availability
  const product = cartItem.product as any;
  if (data.quantity > product.stock) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      `Only ${product.stock} items available in stock`,
    );
  }

  await updateCartItemQuantity(cartItemId, data.quantity);

  const updatedCart = await findCartByUserId(userId);
  return updatedCart! as CartResponse;
};

export const removeFromCartService = async (
  userId: number,
  cartItemId: number,
): Promise<CartResponse> => {
  const cart = await findCartByUserId(userId);
  if (!cart) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Cart not found');
  }

  // Verify the cart item belongs to the user's cart
  const cartItem = cart.items.find((item: any) => item.id === cartItemId);
  if (!cartItem) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Cart item not found');
  }

  await removeCartItem(cartItemId);

  const updatedCart = await findCartByUserId(userId);
  return updatedCart! as CartResponse;
};

export const clearCartService = async (userId: number): Promise<CartResponse> => {
  const cart = await findCartByUserId(userId);
  if (!cart) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Cart not found');
  }

  await clearCart(cart.id);

  const updatedCart = await findCartByUserId(userId);
  return updatedCart! as CartResponse;
};

export const getCartSummaryService = async (userId: number): Promise<CartSummary> => {
  const cart = await getOrCreateCart(userId);

  const totalItems = cart!.items.reduce((sum: number, item: any) => sum + item.quantity, 0);
  const totalPrice = cart!.items.reduce((sum: number, item: any) => {
    const product = item.product as any;
    return sum + product.price * item.quantity;
  }, 0);

  return {
    items: cart!.items as any,
    totalItems,
    totalPrice,
  };
};
