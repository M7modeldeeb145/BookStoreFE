import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, map, shareReplay, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { CategoryDto, CategoryUpsertDto } from '../models/category.model';
import { unwrap } from '../utils/api.utils';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/categories`;

  private cache$: Observable<CategoryDto[]> | null = null;

  /** Last loaded categories (handy for templates). */
  readonly categories = signal<CategoryDto[]>([]);

  /** Returns all categories; cached unless `refresh` is true. */
  getAll(refresh = false): Observable<CategoryDto[]> {
    if (!this.cache$ || refresh) {
      this.cache$ = this.http.get<ApiResponse<CategoryDto[]>>(this.baseUrl).pipe(
        map(res => res.data ?? []),
        tap(list => this.categories.set(list)),
        // Reset cache on error so the next call retries.
        catchError(err => {
          this.cache$ = null;
          return throwError(() => err);
        }),
        shareReplay({ bufferSize: 1, refCount: false })
      );
    }
    return this.cache$;
  }

  getById(id: number): Observable<CategoryDto> {
    return this.http.get<ApiResponse<CategoryDto>>(`${this.baseUrl}/${id}`).pipe(unwrap());
  }

  create(body: CategoryUpsertDto): Observable<CategoryDto> {
    return this.http.post<ApiResponse<CategoryDto>>(this.baseUrl, body).pipe(
      unwrap(),
      tap(() => this.invalidate())
    );
  }

  update(id: number, body: CategoryUpsertDto): Observable<CategoryDto> {
    return this.http.put<ApiResponse<CategoryDto>>(`${this.baseUrl}/${id}`, body).pipe(
      unwrap(),
      tap(() => this.invalidate())
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<ApiResponse<unknown>>(`${this.baseUrl}/${id}`).pipe(
      map(() => void 0),
      tap(() => this.invalidate())
    );
  }

  invalidate(): void {
    this.cache$ = null;
  }
}
