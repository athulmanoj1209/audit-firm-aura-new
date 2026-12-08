import { PrefferedLanguages, UserState } from '@/app/state/user/user.reducer';

/* ============================================================
 *  Static (offline) authentication data
 *
 *  While the backend is not available, login and logout run entirely in
 *  the browser against the credentials and user below - no API calls.
 *  Set STATIC_AUTH_ENABLED to false to switch back to the real
 *  /Audit/auditor-login, /Audit/logout and /Audit/Refresh endpoints.
 * ============================================================ */

export const STATIC_AUTH_ENABLED = true;

/** The only credentials accepted in static mode. */
export const STATIC_LOGIN_CREDENTIALS = {
  email: 'aura.admin@crowe.ae',
  password: 'aura2026',
} as const;

/** The user put into the store (and local storage) after a static login. */
export const STATIC_USER: UserState = {
  id: 1,
  userName: 'Aura Admin',
  email: STATIC_LOGIN_CREDENTIALS.email,
  profileRole: 'Admin',
  billingRole: 'Admin',
  prefferedLanguage: PrefferedLanguages.EnglishUS,
  timeZone: 'Asia/Dubai',
};

/**
 * Placeholder access token. It is encrypted before it goes into the store,
 * the same shape the backend token has, so code that decrypts the token
 * keeps working.
 */
export const STATIC_ACCESS_TOKEN = 'static-demo-access-token';

/** How long a static session lasts before it counts as expired. */
export const STATIC_SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export const STATIC_LOGIN_FAILED_MESSAGE = 'Invalid email or password. Please try again.';
