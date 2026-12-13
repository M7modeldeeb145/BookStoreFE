import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { I18nService } from './i18n.service';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
export const MAX_MUSHAF_IMAGES = 10;

@Injectable({ providedIn: 'root' })
export class UploadService {
  private readonly http = inject(HttpClient);
  private readonly i18n = inject(I18nService);

  /** Validates an image file client-side. Returns an error message or null. */
  validateImage(file: File): string | null {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return this.i18n.t('error.invalidImageType');
    if (file.size > MAX_IMAGE_SIZE) return this.i18n.t('error.imageTooLarge');
    return null;
  }

  /** Uploads a single image and returns its (relative) URL. */
  uploadImage(file: File): Observable<string> {
    const form = new FormData();
    form.append('file', file, file.name);
    return this.http
      .post<ApiResponse<{ url: string }>>(`${environment.apiUrl}/uploads/image`, form)
      .pipe(map(res => res.data.url));
  }

  /** Uploads multiple images at once and returns their (relative) URLs. */
  uploadImages(files: File[]): Observable<string[]> {
    const form = new FormData();
    for (const file of files) {
      form.append('files', file, file.name);
    }
    return this.http
      .post<ApiResponse<{ urls: string[] }>>(`${environment.apiUrl}/uploads/images`, form)
      .pipe(map(res => res.data.urls));
  }
}
