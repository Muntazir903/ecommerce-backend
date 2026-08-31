import { ApiError } from '../utils/ApiError.js';
import { HTTP_STATUS } from '../shared/httpStatus.js';
import { CreateProductDto, UpdateProductDto } from '../dto/product.dto.js';
import { prisma } from '../database/prisma.js';

export const validateSlug = (slug: string): boolean => {
  const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  return slugRegex.test(slug);
};

export const validateNumber = (value: any, fieldName: string): void => {
  if (typeof value !== 'number' || isNaN(value)) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST, 
      `${fieldName} must be a number`
    );
  }
};

export const validateString = (value: any, fieldName: string): void => {
  if (typeof value !== 'string') {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST, 
      `${fieldName} must be a string`
    );
  }
};

export const validateCreateProduct = async (data: CreateProductDto): Promise<void> => {
  const errors: Record<string, string[]> = {};

  // Type validation
  validateString(data.sku, 'SKU');
  validateString(data.slug, 'Slug');
  validateString(data.title, 'Title');
  validateString(data.brand, 'Brand');
  validateNumber(data.price, 'Price');
  validateNumber(data.stock, 'Stock');
  validateNumber(data.categoryId, 'Category ID');

  if (data.description !== undefined && data.description !== null) {
    validateString(data.description, 'Description');
  }

  if (data.compareAtPrice !== undefined && data.compareAtPrice !== null) {
    validateNumber(data.compareAtPrice, 'Compare at price');
  }

  // SKU validation
  if (!data.sku || data.sku.trim().length < 3) {
    errors.sku = errors.sku || [];
    errors.sku.push('SKU must be at least 3 characters');
  }

  if (data.sku && data.sku.trim().length > 50) {
    errors.sku = errors.sku || [];
    errors.sku.push('SKU must not exceed 50 characters');
  }

  // Check for duplicate SKU
  const existingSku = await prisma.product.findFirst({
    where: { sku: data.sku.trim() }
  });
  
  if (existingSku) {
    errors.sku = errors.sku || [];
    errors.sku.push('SKU already exists');
  }

  // Slug validation
  if (!data.slug || !validateSlug(data.slug)) {
    errors.slug = errors.slug || [];
    errors.slug.push('Slug must contain only lowercase letters, numbers, and hyphens');
  }

  if (data.slug && data.slug.length > 100) {
    errors.slug = errors.slug || [];
    errors.slug.push('Slug must not exceed 100 characters');
  }

  // Check for duplicate slug
  const existingSlug = await prisma.product.findFirst({
    where: { slug: data.slug }
  });
  
  if (existingSlug) {
    errors.slug = errors.slug || [];
    errors.slug.push('Slug already exists');
  }

  // Title validation
  if (!data.title || data.title.trim().length < 3) {
    errors.title = errors.title || [];
    errors.title.push('Title must be at least 3 characters');
  }

  if (data.title && data.title.trim().length > 200) {
    errors.title = errors.title || [];
    errors.title.push('Title must not exceed 200 characters');
  }

  // Brand validation
  if (!data.brand || data.brand.trim().length < 2) {
    errors.brand = errors.brand || [];
    errors.brand.push('Brand must be at least 2 characters');
  }

  if (data.brand && data.brand.trim().length > 100) {
    errors.brand = errors.brand || [];
    errors.brand.push('Brand must not exceed 100 characters');
  }

  // Price validation
  if (data.price <= 0) {
    errors.price = errors.price || [];
    errors.price.push('Price must be greater than 0');
  }

  if (data.price > 1000000) {
    errors.price = errors.price || [];
    errors.price.push('Price must not exceed 1,000,000');
  }

  // Compare at price validation
  if (data.compareAtPrice !== undefined && data.compareAtPrice !== null) {
    if (data.compareAtPrice <= 0) {
      errors.compareAtPrice = errors.compareAtPrice || [];
      errors.compareAtPrice.push('Compare at price must be greater than 0');
    }

    if (data.compareAtPrice <= data.price) {
      errors.compareAtPrice = errors.compareAtPrice || [];
      errors.compareAtPrice.push('Compare at price must be greater than regular price');
    }
  }

  // Stock validation
  if (data.stock < 0) {
    errors.stock = errors.stock || [];
    errors.stock.push('Stock cannot be negative');
  }

  if (data.stock > 1000000) {
    errors.stock = errors.stock || [];
    errors.stock.push('Stock must not exceed 1,000,000');
  }

  // Category ID validation
  if (!data.categoryId || data.categoryId <= 0) {
    errors.categoryId = errors.categoryId || [];
    errors.categoryId.push('Valid category ID is required');
  }

  // Check if category exists
  const category = await prisma.category.findUnique({
    where: { id: data.categoryId }
  });
  
  if (!category) {
    errors.categoryId = errors.categoryId || [];
    errors.categoryId.push('Category not found. Please create the category first.');
  }

  // Description validation
  if (data.description && data.description.length > 2000) {
    errors.description = errors.description || [];
    errors.description.push('Description must not exceed 2000 characters');
  }

  if (Object.keys(errors).length > 0) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, JSON.stringify({ errors }), true, 'VALIDATION_ERROR');
  }
};

export const validateUpdateProduct = async (data: UpdateProductDto, productId: number): Promise<void> => {
  const errors: Record<string, string[]> = {};

  // Type validation
  if (data.sku !== undefined) {
    validateString(data.sku, 'SKU');
  }
  
  if (data.slug !== undefined) {
    validateString(data.slug, 'Slug');
  }
  
  if (data.title !== undefined) {
    validateString(data.title, 'Title');
  }
  
  if (data.brand !== undefined) {
    validateString(data.brand, 'Brand');
  }
  
  if (data.price !== undefined) {
    validateNumber(data.price, 'Price');
  }
  
  if (data.stock !== undefined) {
    validateNumber(data.stock, 'Stock');
  }
  
  if (data.categoryId !== undefined) {
    validateNumber(data.categoryId, 'Category ID');
  }
  
  if (data.description !== undefined && data.description !== null) {
    validateString(data.description, 'Description');
  }
  
  if (data.compareAtPrice !== undefined && data.compareAtPrice !== null) {
    validateNumber(data.compareAtPrice, 'Compare at price');
  }

  // SKU validation
  if (data.sku !== undefined) {
    if (data.sku.trim().length < 3) {
      errors.sku = errors.sku || [];
      errors.sku.push('SKU must be at least 3 characters');
    }

    if (data.sku.trim().length > 50) {
      errors.sku = errors.sku || [];
      errors.sku.push('SKU must not exceed 50 characters');
    }

    // Check for duplicate SKU (excluding current product)
    const existingSku = await prisma.product.findFirst({
      where: { 
        sku: data.sku.trim(),
        id: { not: productId }
      }
    });
    
    if (existingSku) {
      errors.sku = errors.sku || [];
      errors.sku.push('SKU already exists');
    }
  }

  // Slug validation
  if (data.slug !== undefined) {
    if (!validateSlug(data.slug)) {
      errors.slug = errors.slug || [];
      errors.slug.push('Slug must contain only lowercase letters, numbers, and hyphens');
    }

    if (data.slug.length > 100) {
      errors.slug = errors.slug || [];
      errors.slug.push('Slug must not exceed 100 characters');
    }

    // Check for duplicate slug (excluding current product)
    const existingSlug = await prisma.product.findFirst({
      where: { 
        slug: data.slug,
        id: { not: productId }
      }
    });
    
    if (existingSlug) {
      errors.slug = errors.slug || [];
      errors.slug.push('Slug already exists');
    }
  }

  // Title validation
  if (data.title !== undefined) {
    if (data.title.trim().length < 3) {
      errors.title = errors.title || [];
      errors.title.push('Title must be at least 3 characters');
    }

    if (data.title.trim().length > 200) {
      errors.title = errors.title || [];
      errors.title.push('Title must not exceed 200 characters');
    }
  }

  // Brand validation
  if (data.brand !== undefined) {
    if (data.brand.trim().length < 2) {
      errors.brand = errors.brand || [];
      errors.brand.push('Brand must be at least 2 characters');
    }

    if (data.brand.trim().length > 100) {
      errors.brand = errors.brand || [];
      errors.brand.push('Brand must not exceed 100 characters');
    }
  }

  // Price validation
  if (data.price !== undefined) {
    if (data.price <= 0) {
      errors.price = errors.price || [];
      errors.price.push('Price must be greater than 0');
    }

    if (data.price > 1000000) {
      errors.price = errors.price || [];
      errors.price.push('Price must not exceed 1,000,000');
    }
  }

  // Compare at price validation
  if (data.compareAtPrice !== undefined && data.compareAtPrice !== null) {
    if (data.compareAtPrice <= 0) {
      errors.compareAtPrice = errors.compareAtPrice || [];
      errors.compareAtPrice.push('Compare at price must be greater than 0');
    }

    const currentPrice = data.price !== undefined ? data.price : (await prisma.product.findUnique({ where: { id: productId } }))?.price || 0;
    
    if (data.compareAtPrice <= currentPrice) {
      errors.compareAtPrice = errors.compareAtPrice || [];
      errors.compareAtPrice.push('Compare at price must be greater than regular price');
    }
  }

  // Stock validation
  if (data.stock !== undefined) {
    if (data.stock < 0) {
      errors.stock = errors.stock || [];
      errors.stock.push('Stock cannot be negative');
    }

    if (data.stock > 1000000) {
      errors.stock = errors.stock || [];
      errors.stock.push('Stock must not exceed 1,000,000');
    }
  }

  // Category ID validation
  if (data.categoryId !== undefined) {
    if (data.categoryId <= 0) {
      errors.categoryId = errors.categoryId || [];
      errors.categoryId.push('Valid category ID is required');
    }

    // Check if category exists
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId }
    });
    
    if (!category) {
      errors.categoryId = errors.categoryId || [];
      errors.categoryId.push('Category not found. Please create the category first.');
    }
  }

  // Description validation
  if (data.description !== undefined && data.description.length > 2000) {
    errors.description = errors.description || [];
    errors.description.push('Description must not exceed 2000 characters');
  }

  if (Object.keys(errors).length > 0) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, JSON.stringify({ errors }), true, 'VALIDATION_ERROR');
  }
};
