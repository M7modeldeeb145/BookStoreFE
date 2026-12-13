import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, PagedResult } from '../models/api-response.model';
import { BookDto, BookQuery, BookUpsertDto } from '../models/book.model';
import { toHttpParams, unwrap, unwrapPaged } from '../utils/api.utils';

@Injectable({ providedIn: 'root' })
export class BookService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/books`;

  getBooks(query: BookQuery = {}): Observable<PagedResult<BookDto>> {
    return this.http
      .get<ApiResponse<BookDto[]>>(this.baseUrl, { params: toHttpParams(query) })
      .pipe(unwrapPaged());
  }

  getBook(id: number): Observable<BookDto> {
    return this.http.get<ApiResponse<BookDto>>(`${this.baseUrl}/${id}`).pipe(unwrap());
  }

  /** Books from the same category, excluding the given book. */
  getRelated(book: BookDto, count = 4): Observable<BookDto[]> {
    return this.getBooks({ categoryId: book.categoryId, sortBy: 'bestselling', page: 1, pageSize: count + 1 }).pipe(
      map(res => res.items.filter(b => b.id !== book.id).slice(0, count))
    );
  }

  create(body: BookUpsertDto): Observable<BookDto> {
    return this.http.post<ApiResponse<BookDto>>(this.baseUrl, body).pipe(unwrap());
  }

  update(id: number, body: BookUpsertDto): Observable<BookDto> {
    return this.http.put<ApiResponse<BookDto>>(`${this.baseUrl}/${id}`, body).pipe(unwrap());
  }

  delete(id: number): Observable<void> {
    return this.http.delete<ApiResponse<unknown>>(`${this.baseUrl}/${id}`).pipe(map(() => void 0));
  }
}
