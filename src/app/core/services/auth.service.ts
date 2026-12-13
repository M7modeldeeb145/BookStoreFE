import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { AuthResponse, LoginRequest, RegisterRequest, UpdateProfileRequest, UserDto } from '../models/auth.model';
import { unwrap } from '../utils/api.utils';

const TOKEN_KEY = 'bs_token';
const USER_KEY = 'bs_user';
const EXPIRES_KEY = 'bs_expires';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly baseUrl = `${environment.apiUrl}/auth`;

  private readonly _currentUser = signal<UserDto | null>(null);
  private readonly _token = signal<string | null>(null);

  readonly currentUser = this._currentUser.asReadonly();
  readonly isLoggedIn = computed(() => !!this._currentUser() && !!this._token());
  readonly isAdmin = computed(() => this._currentUser()?.role === 'Admin');

  constructor() {
    this.restoreSession();
  }

  get token(): string | null {
    if (this._token() && this.isExpired()) {
      this.clearSession();
    }
    return this._token();
  }

  login(body: LoginRequest): Observable<AuthResponse> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/login`, body).pipe(
      unwrap(),
      tap(res => this.setSession(res))
    );
  }

  register(body: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/register`, body).pipe(
      unwrap(),
      tap(res => this.setSession(res))
    );
  }

  me(): Observable<UserDto> {
    return this.http.get<ApiResponse<UserDto>>(`${this.baseUrl}/me`).pipe(
      unwrap(),
      tap(user => this.updateUser(user))
    );
  }

  updateProfile(body: UpdateProfileRequest): Observable<UserDto> {
    return this.http.put<ApiResponse<UserDto>>(`${this.baseUrl}/profile`, body).pipe(
      unwrap(),
      tap(user => this.updateUser(user))
    );
  }

  logout(redirect = true): void {
    this.clearSession();
    if (redirect) this.router.navigate(['/']);
  }

  /** Clears local session without navigation (used by the error interceptor). */
  clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(EXPIRES_KEY);
    this._token.set(null);
    this._currentUser.set(null);
  }

  private setSession(res: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, res.token);
    localStorage.setItem(USER_KEY, JSON.stringify(res.user));
    localStorage.setItem(EXPIRES_KEY, res.expiresAt);
    this._token.set(res.token);
    this._currentUser.set(res.user);
  }

  private updateUser(user: UserDto): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this._currentUser.set(user);
  }

  private restoreSession(): void {
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      const userJson = localStorage.getItem(USER_KEY);
      if (!token || !userJson || this.isExpired()) {
        this.clearSession();
        return;
      }
      this._token.set(token);
      this._currentUser.set(JSON.parse(userJson) as UserDto);
    } catch {
      this.clearSession();
    }
  }

  private isExpired(): boolean {
    const expires = localStorage.getItem(EXPIRES_KEY);
    if (!expires) return true;
    const time = Date.parse(expires);
    return isNaN(time) || time <= Date.now();
  }
}
