export type BookSortBy = 'newest' | 'price_asc' | 'price_desc' | 'title' | 'rating' | 'bestselling';

export interface BookDto {
  id: number;
  title: string;
  titleAr?: string | null;
  author: string;
  authorAr?: string | null;
  isbn?: string;
  description?: string;
  descriptionAr?: string | null;
  price: number;
  discountPrice?: number | null;
  finalPrice: number;
  stockQuantity: number;
  coverImageUrl?: string;
  imageUrls?: string[];
  publisher?: string;
  publishedDate?: string | null;
  pageCount?: number | null;
  language?: string;
  isFeatured: boolean;
  categoryId: number;
  categoryName: string;
  categoryNameAr?: string | null;
  averageRating: number;
  reviewCount: number;
  soldCount: number;
  createdAt: string;
}

export interface BookUpsertDto {
  title: string;
  titleAr?: string | null;
  author: string;
  authorAr?: string | null;
  isbn?: string;
  description?: string;
  descriptionAr?: string | null;
  price: number;
  discountPrice?: number | null;
  stockQuantity: number;
  coverImageUrl?: string;
  imageUrls?: string[];
  publisher?: string;
  publishedDate?: string | null;
  pageCount?: number | null;
  language?: string;
  isFeatured: boolean;
  categoryId: number;
}

export interface BookQuery {
  search?: string | null;
  categoryId?: number | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  inStock?: boolean | null;
  featured?: boolean | null;
  sortBy?: BookSortBy | null;
  page?: number;
  pageSize?: number;
}

export const BOOK_SORT_OPTIONS: { value: BookSortBy; labelKey: string }[] = [
  { value: 'newest', labelKey: 'sort.newest' },
  { value: 'bestselling', labelKey: 'sort.bestselling' },
  { value: 'rating', labelKey: 'sort.rating' },
  { value: 'price_asc', labelKey: 'sort.price_asc' },
  { value: 'price_desc', labelKey: 'sort.price_desc' },
  { value: 'title', labelKey: 'sort.title' }
];
