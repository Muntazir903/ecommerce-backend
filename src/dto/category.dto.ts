export interface CreateCategoryDto {
  name: string;

  slug: string;

  description?: string;

  image?: string;
}

export type UpdateCategoryDto = Partial<CreateCategoryDto>;