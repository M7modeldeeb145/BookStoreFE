import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, PagedResult } from '../models/api-response.model';
import { CreateOrderDto, OrderDto, OrderQuery, OrderStatus } from '../models/order.model';
import { toHttpParams, unwrap, unwrapPaged } from '../utils/api.utils';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/orders`;

  create(body: CreateOrderDto): Observable<OrderDto> {
    return this.http.post<ApiResponse<OrderDto>>(this.baseUrl, body).pipe(unwrap());
  }

  getMyOrders(page = 1, pageSize = 10): Observable<PagedResult<OrderDto>> {
    return this.http
      .get<ApiResponse<OrderDto[]>>(`${this.baseUrl}/my`, { params: toHttpParams({ page, pageSize }) })
      .pipe(unwrapPaged());
  }

  getById(id: number): Observable<OrderDto> {
    return this.http.get<ApiResponse<OrderDto>>(`${this.baseUrl}/${id}`).pipe(unwrap());
  }

  trackByOrderNumber(orderNumber: string): Observable<OrderDto> {
    return this.http
      .get<ApiResponse<OrderDto>>(`${this.baseUrl}/track/${encodeURIComponent(orderNumber)}`)
      .pipe(unwrap());
  }

  cancel(id: number): Observable<OrderDto> {
    return this.http.post<ApiResponse<OrderDto>>(`${this.baseUrl}/${id}/cancel`, {}).pipe(unwrap());
  }

  /** Admin: all orders with filters. */
  getAll(query: OrderQuery = {}): Observable<PagedResult<OrderDto>> {
    return this.http
      .get<ApiResponse<OrderDto[]>>(this.baseUrl, { params: toHttpParams(query) })
      .pipe(unwrapPaged());
  }

  /** Admin: change order status. */
  updateStatus(id: number, status: OrderStatus): Observable<OrderDto> {
    return this.http.put<ApiResponse<OrderDto>>(`${this.baseUrl}/${id}/status`, { status }).pipe(unwrap());
  }
}
