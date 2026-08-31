export interface CreateCategoryDto {
  name: string;

  slug: string;

  description?: string;
}

export type UpdateCategoryDto = Partial<CreateCategoryDto>;