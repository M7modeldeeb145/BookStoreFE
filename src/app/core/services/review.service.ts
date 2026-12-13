import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { CreateReviewDto, ReviewDto } from '../models/review.model';
import { unwrap } from '../utils/api.utils';

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private readonly http = inject(HttpClient);
  private url(bookId: number): string {
    return `${environment.apiUrl}/books/${bookId}/reviews`;
  }

  getForBook(bookId: number): Observable<ReviewDto[]> {
    return this.http.get<ApiResponse<ReviewDto[]>>(this.url(bookId)).pipe(map(res => res.data ?? []));
  }

  create(bookId: number, body: CreateReviewDto): Observable<ReviewDto> {
    return this.http.post<ApiResponse<ReviewDto>>(this.url(bookId), body).pipe(unwrap());
  }

  delete(bookId: number, reviewId: number): Observable<void> {
    return this.http.delete<ApiResponse<unknown>>(`${this.url(bookId)}/${reviewId}`).pipe(map(() => void 0));
  }
}
