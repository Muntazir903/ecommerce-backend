import { ApiError } from '../utils/ApiError.js';
import { HTTP_STATUS } from '../shared/httpStatus.js';
import { CreateCategoryDto, UpdateCategoryDto } from '../dto/category.dto.js';
import { prisma } from '../database/prisma.js';

export const validateSlug = (slug: string): boolean => {
  const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  return slugRegex.test(slug);
};


export const validateCreateCategory = async (data: CreateCategoryDto): Promise<void> => {
  const errors: Record<string, string[]> = {};

  // Name validation
  if (!data.name || data.name.trim().length < 2) {
    errors.name = errors.name || [];
    errors.name.push('Category name must be at least 2 characters');
  }

  if (data.name && data.name.trim().length > 100) {
    errors.name = errors.name || [];
    errors.name.push('Category name must not exceed 100 characters');
  }

  // Check for duplicate name
  const existingName = await prisma.category.findFirst({
    where: { name: data.name.trim() }
  });
  
  if (existingName) {
    errors.name = errors.name || [];
    errors.name.push('Category name already exists');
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
  const existingSlug = await prisma.category.findFirst({
    where: { slug: data.slug }
  });
  
  if (existingSlug) {
    errors.slug = errors.slug || [];
    errors.slug.push('Slug already exists');
  }

  // Description validation
  if (data.description && data.description.length > 500) {
    errors.description = errors.description || [];
    errors.description.push('Description must not exceed 500 characters');
  }

  if (Object.keys(errors).length > 0) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, JSON.stringify({ errors }), true, 'VALIDATION_ERROR');
  }
};

export const validateUpdateCategory = async (data: UpdateCategoryDto, categoryId: number): Promise<void> => {
  const errors: Record<string, string[]> = {};

  // Name validation
  if (data.name !== undefined) {
    if (data.name.trim().length < 2) {
      errors.name = errors.name || [];
      errors.name.push('Category name must be at least 2 characters');
    }

    if (data.name.trim().length > 100) {
      errors.name = errors.name || [];
      errors.name.push('Category name must not exceed 100 characters');
    }

    // Check for duplicate name (excluding current category)
    const existingName = await prisma.category.findFirst({
      where: { 
        name: data.name.trim(),
        id: { not: categoryId }
      }
    });
    
    if (existingName) {
      errors.name = errors.name || [];
      errors.name.push('Category name already exists');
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

    // Check for duplicate slug (excluding current category)
    const existingSlug = await prisma.category.findFirst({
      where: { 
        slug: data.slug,
        id: { not: categoryId }
      }
    });
    
    if (existingSlug) {
      errors.slug = errors.slug || [];
      errors.slug.push('Slug already exists');
    }
  }

  // Description validation
  if (data.description !== undefined && data.description.length > 500) {
    errors.description = errors.description || [];
    errors.description.push('Description must not exceed 500 characters');
  }

  if (Object.keys(errors).length > 0) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, JSON.stringify({ errors }), true, 'VALIDATION_ERROR');
  }
};
