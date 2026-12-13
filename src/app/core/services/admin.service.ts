import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, PagedResult } from '../models/api-response.model';
import { UserDto } from '../models/auth.model';
import { CustomerContactDto, DashboardDto } from '../models/dashboard.model';
import { toHttpParams, unwrap, unwrapPaged } from '../utils/api.utils';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/admin`;

  getDashboard(): Observable<DashboardDto> {
    return this.http.get<ApiResponse<DashboardDto>>(`${this.baseUrl}/dashboard`).pipe(unwrap());
  }

  getUsers(query: { search?: string | null; page?: number; pageSize?: number } = {}): Observable<PagedResult<UserDto>> {
    return this.http
      .get<ApiResponse<UserDto[]>>(`${this.baseUrl}/users`, { params: toHttpParams(query) })
      .pipe(unwrapPaged());
  }

  getCustomers(
    query: { search?: string | null; page?: number; pageSize?: number } = {}
  ): Observable<PagedResult<CustomerContactDto>> {
    return this.http
      .get<ApiResponse<CustomerContactDto[]>>(`${this.baseUrl}/customers`, { params: toHttpParams(query) })
      .pipe(unwrapPaged());
  }
}
