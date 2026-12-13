export interface CategoryDto {
  id: number;
  name: string;
  nameAr?: string | null;
  description?: string;
  descriptionAr?: string | null;
  bookCount: number;
}

export interface CategoryUpsertDto {
  name: string;
  nameAr?: string | null;
  description?: string;
  descriptionAr?: string | null;
}
