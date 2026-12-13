/** Snapshot of a book/edition stored in the client-side cart. */
export interface CartItem {
  bookId: number;
  title: string;
  titleAr?: string | null;
  author: string;
  authorAr?: string | null;
  coverImageUrl?: string;
  /** finalPrice at the time it was added */
  unitPrice: number;
  stockQuantity: number;
  quantity: number;
}

export const FREE_SHIPPING_THRESHOLD = 500;
export const SHIPPING_FEE = 50;
