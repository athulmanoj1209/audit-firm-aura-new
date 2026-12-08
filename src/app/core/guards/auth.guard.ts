import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { Store } from '@ngrx/store';
import { selectAccessToken, selectSessionExpiration } from '@/app/state/auth/auth.selector';
import { AuthService } from '@/app/core/services/auth.service';

/* ============================================================
 *  Route guards
 *
 *  authGuard  - on the main layout route ('' in app.routes.ts), so it covers
 *               every application page (and, via canActivateChild, every
 *               navigation between them). The user counts as signed in when
 *               the store holds an access token whose session has not expired.
 *               Otherwise the guard clears any stale session and sends the
 *               user to /auth/login?returnUrl=<the page they asked for>.
 *
 *  guestGuard - on /auth/login: a user who is already signed in goes
 *               straight to the home page instead of seeing the login form.
 *
 *  The store is filled before the first navigation: AuthService.restoreSession()
 *  runs in provideAppInitializer (app.config.ts), and Angular waits for app
 *  initializers before the router's initial navigation - so a page refresh
 *  while signed in is not bounced to the login page.
 * ============================================================ */

export const LOGIN_URL = '/auth/login';

/** True when the store has an access token and its session has not expired. */
function hasValidSession(): boolean {
  const store = inject(Store);
  const accessToken = store.selectSignal(selectAccessToken)();
  if (!accessToken) return false;

  const expiry = store.selectSignal(selectSessionExpiration)();
  if (!expiry) return true; // no expiry recorded - the token alone decides
  const expiresAt = new Date(expiry).getTime();
  return isNaN(expiresAt) || expiresAt > Date.now();
}

export const authGuard: CanActivateFn = (_route, state): boolean | UrlTree => {
  if (hasValidSession()) return true;

  // Expired or missing session: drop whatever is left so the topbar/sidebar
  // don't show a half-signed-in user, then go to the login page.
  inject(AuthService).staticLogout();
  return inject(Router).createUrlTree([LOGIN_URL], {
    queryParams: state.url && state.url !== '/' ? { returnUrl: state.url } : undefined,
  });
};

export const guestGuard: CanActivateFn = (): boolean | UrlTree =>
  hasValidSession() ? inject(Router).createUrlTree(['/']) : true;
