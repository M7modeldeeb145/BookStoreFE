import { HttpParams } from '@angular/common/http';
import { OperatorFunction, map } from 'rxjs';
import { AR_TRANSLATIONS } from '../i18n/ar';
import { EN_TRANSLATIONS } from '../i18n/en';
import { ApiResponse, PagedResult } from '../models/api-response.model';
import { Lang } from '../services/i18n.service';

/** Builds HttpParams skipping null / undefined / empty-string values. */
export function toHttpParams(query: object | null | undefined): HttpParams {
  let params = new HttpParams();
  if (!query) return params;
  for (const [key, value] of Object.entries(query)) {
    if (value === null || value === undefined || value === '') continue;
    params = params.set(key, String(value));
  }
  return params;
}

/** Unwraps `data` from the API envelope. */
export function unwrap<T>(): OperatorFunction<ApiResponse<T>, T> {
  return map(res => res.data);
}

/** Unwraps a paged envelope into `{ items, totalCount }`. */
export function unwrapPaged<T>(): OperatorFunction<ApiResponse<T[]>, PagedResult<T>> {
  return map(res => ({
    items: res.data ?? [],
    totalCount: res.totalCount ?? res.data?.length ?? 0
  }));
}

/** Extracts a localized human-readable message from an HttpErrorResponse-like object. */
export function extractErrorMessage(err: unknown, fallback?: string, lang: Lang = 'en'): string {
  const dict = lang === 'ar' ? AR_TRANSLATIONS : EN_TRANSLATIONS;
  const e = err as { error?: unknown; message?: string; status?: number };
  const body = e?.error as Partial<ApiResponse<unknown>> | string | null | undefined;
  if (body && typeof body === 'object') {
    const preferred = lang === 'ar' ? body.messageAr || body.messageEn : body.messageEn || body.messageAr;
    if (preferred && preferred.trim().length > 0) return preferred;
  }
  if (typeof body === 'string' && body.trim().length > 0 && body.length < 300) return body;
  if (e?.status === 0) return dict['error.network'];
  if (e?.status === 403) return dict['error.forbidden'];
  if (e?.status === 404) return dict['error.notFound'];
  return fallback ?? dict['error.generic'];
}
