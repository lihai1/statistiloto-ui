import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { LanguageService } from '../i18n/language.service';
import { ToastService } from '../../shared/components/toast/toast.service';

/**
 * Global HTTP error interceptor.
 * - 401: attempt silent token refresh; if still failing, redirect to login.
 * - 429: show rate-limit toast.
 * - 503/502: show service-unavailable toast.
 * All other errors are re-thrown for component-level handling.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const lang = inject(LanguageService);
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      switch (err.status) {
        case 401:
          // Token expired — try refresh, then redirect to login on failure.
          // The auth interceptor handles the refresh attempt; if we get here
          // the refresh already failed. Force re-login.
          console.warn('Unauthorized — session expired', err.url);
          toast.info(lang.t('common.sessionExpired'));
          // Defer login redirect to avoid interrupting current cycle.
          setTimeout(() => auth.login(), 500);
          break;
        case 429:
          console.warn('Rate limited by edge proxy', err.url);
          toast.error(lang.t('common.rateLimited'));
          break;
        case 502:
        case 503:
          console.warn('Service unavailable', err.url);
          toast.error(lang.t('common.serviceUnavailable'));
          break;
      }
      return throwError(() => err);
    }),
  );
};
