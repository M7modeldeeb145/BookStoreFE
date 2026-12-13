import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { I18nService } from '../services/i18n.service';
import { NotificationService } from '../services/notification.service';
import { extractErrorMessage } from '../utils/api.utils';

/** Set to true on a request to suppress the global error toast. */
export const SKIP_ERROR_TOAST = new HttpContextToken<boolean>(() => false);

const AUTH_ENDPOINTS = ['/auth/login', '/auth/register'];

/**
 * Global HTTP error handling:
 * - 401 -> clear session and redirect to /login with returnUrl
 * - otherwise toast localized `messageAr` / `messageEn` (or a sensible fallback)
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const notify = inject(NotificationService);
  const i18n = inject(I18nService);

  return next(req).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse) {
        const isAuthEndpoint = AUTH_ENDPOINTS.some(p => req.url.includes(p));
        const silent = req.context.get(SKIP_ERROR_TOAST);

        if (err.status === 401 && !isAuthEndpoint) {
          const wasLoggedIn = auth.isLoggedIn();
          auth.clearSession();
          if (!silent) {
            notify.warning(wasLoggedIn ? i18n.t('error.sessionExpired') : i18n.t('error.pleaseSignIn'));
          }
          const currentUrl = router.url;
          if (!currentUrl.startsWith('/login')) {
            router.navigate(['/login'], { queryParams: { returnUrl: currentUrl } });
          }
        } else if (!silent) {
          const fallback = err.status === 401 ? i18n.t('error.invalidCredentials') : undefined;
          notify.error(extractErrorMessage(err, fallback, i18n.lang()));
        }
      }
      return throwError(() => err);
    })
  );
};
