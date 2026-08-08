import { ProductStatus } from "../generated/client/index.js";

export interface CreateProductDto {
  sku: string;

  slug: string;

  title: string;

  description?: string;

  price: number;

  compareAtPrice?: number;

  stock: number;

  categoryId: number;

  brand: string;

  featured?: boolean;

  flashSale?: boolean;

  bestSeller?: boolean;

  newArrival?: boolean;

  trending?: boolean;
}

export interface ProductQueryDto {
  page?: number;
  limit?: number;

  search?: string;

  categoryId?: number;
  brand?: string;

  status?: ProductStatus;

  featured?: boolean;
  flashSale?: boolean;
  bestSeller?: boolean;
  newArrival?: boolean;
  trending?: boolean;

  minPrice?: number;
  maxPrice?: number;

  sort?: 'newest' | 'oldest' | 'price_asc' | 'price_desc';
}

export type UpdateProductDto = Partial<CreateProductDto>;

export interface UploadProductImagesDto {
  alt?: string;
}

export interface ReorderProductImagesDto {
  imageIds: string[];
}