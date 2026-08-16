export interface Book {
  id: number;
  title: string;
  totalCopies: number;
  availableCopies: number;
  waitingListCount: number;
}

export interface CreateBookDto {
  title: string;
  totalCopies: number;
}

export interface UpdateBookDto {
  id: number;
  title: string;
  totalCopies: number;
}
