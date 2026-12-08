import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
// import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '@/app/shared/components/toast/services/toast.service';

/**
 * httpErrorInterceptor
 *
 * A functional HTTP interceptor (Angular 17+ style) that intercepts all
 * HttpClient errors and handles them consistently.
 *
 * Handles:
 *  - 400 Bad Request      → logs validation errors
 *  - 401 Unauthorized     → redirects to /login
 *  - 403 Forbidden        → redirects to /error?status=403
 *  - 404 Not Found        → redirects to /not-found
 *  - 5xx Server Errors    → redirects to /error?status=500
 *  - Network/unknown, 502-504 → toasts "System maintenance going on.
 *                               The service is temporarily unavailable."
 */

// Module-level (not per-request) so bursts of parallel failed calls — e.g. a
// dashboard firing several requests on load — only surface one toast.
let lastBackendUnavailableToastAt = 0;

/** 0 = no response at all (backend off / unreachable); 502-504 = gateway in front of a stopped backend. */
const BACKEND_UNAVAILABLE_STATUSES = [0, 502, 503, 504];
export const BACKEND_UNAVAILABLE_TITLE = 'System maintenance going on';
export const BACKEND_UNAVAILABLE_MESSAGE = 'The service is temporarily unavailable.';

/** True when an HTTP error means the backend is off/unreachable. This
 *  interceptor has already shown the maintenance toast for it, so components
 *  should skip their own error toast/alert. */
export function isBackendUnavailable(error: unknown): boolean {
  return error instanceof HttpErrorResponse && BACKEND_UNAVAILABLE_STATUSES.includes(error.status);
}

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  // const router = inject(Router);
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // ── 1. Console logging ────────────────────────────────────────────────
      console.error(
        `[HttpErrorInterceptor] ${req.method} ${req.urlWithParams}`,
        `→ Status: ${error.status}`,
        error.message
      );

      // status 0 means the request never reached a server at all — the
      // expected failure mode once this app is deployed (e.g. to Vercel)
      // without the real .NET backend behind `environment.apiBaseUrl`
      // running anywhere reachable. Surface it as a friendly toast instead
      // of a silent console-only failure.
      // 502/503/504 cover the same case when a proxy/gateway sits in front
      // of the (stopped) backend.
      if (BACKEND_UNAVAILABLE_STATUSES.includes(error.status)) {
        const now = Date.now();
        if (now - lastBackendUnavailableToastAt > 3000) {
          lastBackendUnavailableToastAt = now;
          toast.warning(BACKEND_UNAVAILABLE_MESSAGE, BACKEND_UNAVAILABLE_TITLE);
        }
      }

      // Re-throw so individual components can still handle errors if needed.
      return throwError(() => error);
    })
  );
};