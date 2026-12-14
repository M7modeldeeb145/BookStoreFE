export interface ReviewDto {
  id: number;
  bookId: number;
  userId?: number | null;
  userName: string;
  rating: number;
  comment?: string;
  createdAt: string;
}

export interface CreateReviewDto {
  rating: number;
  comment?: string;
  reviewerName?: string;
  reviewerPhone?: string;
}
