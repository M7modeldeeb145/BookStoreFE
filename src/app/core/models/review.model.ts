export interface ReviewDto {
  id: number;
  bookId: number;
  userId: number;
  userName: string;
  rating: number;
  comment?: string;
  createdAt: string;
}

export interface CreateReviewDto {
  rating: number;
  comment?: string;
}
