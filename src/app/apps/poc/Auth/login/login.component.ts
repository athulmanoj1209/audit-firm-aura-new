import {
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';

// PrimeNG modules (v18+)
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { CheckboxModule } from 'primeng/checkbox';
import { ButtonModule } from 'primeng/button';

import { AuthLayoutComponent } from '../auth-layout/auth-layout.component';

import { DrawIconComponent } from '@/app/shared/components/draw-icon/draw-icon.component';
import { firstErrorMessage } from '@/app/shared/services/form-validators.service';
import { environment } from '@/app/environments/environment';
import { PrefferedLanguages } from '@/app/state/user/user.reducer';
import { setCredentials } from '@/app/state/auth/auth.action';
import { setUserDetails } from '@/app/state/user/user.action';
import { Localstorage, LocalStoragekeys } from '@/app/shared/services/localstorage.service';
import { AuthService } from '@/app/core/services/auth.service';
import { STATIC_AUTH_ENABLED, STATIC_LOGIN_FAILED_MESSAGE } from '@/app/core/data/static-auth.data';

/* ============================================================
 *  Cygnus Audit — Login page (served at /auth/login)
 *
 *  Signs the auditor in with email + password through
 *  POST /Audit/auditor-login - the same flow the old login page used:
 *  stores the user data + session expiry, fills the auth / user store and
 *  lands on the home route.
 * ============================================================ */

const LOGIN_FAILED_MESSAGE = 'User login was unsuccessful. Please check your email and password.';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    InputTextModule,
    PasswordModule,
    CheckboxModule,
    ButtonModule,
    AuthLayoutComponent,
    DrawIconComponent,
  ],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {

  private readonly router       = inject(Router);
  private readonly http         = inject(HttpClient);
  private readonly store        = inject(Store);
  private readonly localStorage = inject(Localstorage);
  private readonly fb           = inject(FormBuilder);
  private readonly destroyRef   = inject(DestroyRef);
  private readonly authService  = inject(AuthService);

  private readonly route        = inject(ActivatedRoute);

  /** Where to land after a successful sign-in: the page authGuard bounced the
   *  user from (?returnUrl=...), else the home page. Only in-app paths are
   *  accepted, so the query string can't redirect to another site. */
  private get nextRoute(): string {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    return returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//') ? returnUrl : '/';
  }

  /** UI state. */
  readonly submitting  = signal(false);
  readonly serverError = signal<string | null>(null);

  /* ---------------- Form ----------------
   * Note: we don't enforce the strong-password rules on the *login*
   * form. Existing users may have older passwords; only registration
   * and reset-password forms should apply the strength check.
   */
  readonly form = this.fb.group({
    email:      ['', [Validators.required, Validators.email]],
    password:   ['', [Validators.required]],
    rememberMe: [true],
  });

  /* ---------------- Error helpers ---------------- */

  getError(path: string, fieldName?: string): string | null {
    const ctrl = this.form.get(path);
    if (!ctrl || !ctrl.touched) return null;
    return firstErrorMessage(ctrl.errors, fieldName);
  }

  isInvalid(path: string): boolean {
    const ctrl = this.form.get(path);
    return !!ctrl && ctrl.touched && ctrl.invalid;
  }

  /* ---------------- Actions ---------------- */

  onSubmit(): void {
    if (this.submitting()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const payload = {
      email:    raw.email!.trim(),
      password: raw.password!,
    };

    this.submitting.set(true);
    this.serverError.set(null);

    // Backend not available: sign in against the static credentials.
    if (STATIC_AUTH_ENABLED) {
      this.authService.staticLogin(payload.email, payload.password)
        .then((ok) => {
          this.submitting.set(false);
          if (!ok) {
            this.serverError.set(STATIC_LOGIN_FAILED_MESSAGE);
            return;
          }
          this.router.navigateByUrl(this.nextRoute);
        })
        .catch((err) => {
          console.error('Static login failed', err);
          this.submitting.set(false);
          this.serverError.set(LOGIN_FAILED_MESSAGE);
        });
      return;
    }

    this.http
      .post<any>(`${environment.apiBaseUrl}/Audit/auditor-login`, payload, { withCredentials: true, observe: 'response' })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response: HttpResponse<any>) => {
          this.submitting.set(false);
          if (response.status !== 200) {
            this.serverError.set(LOGIN_FAILED_MESSAGE);
            return;
          }
          this.storeSession(response.body?.data);
          this.router.navigateByUrl(this.nextRoute);
        },
        error: (err: HttpErrorResponse) => {
          this.submitting.set(false);
          this.serverError.set(this.messageFor(err));
        },
      });
  }

  /** Saves the signed-in auditor and session the same way the old login page did. */
  private storeSession(data: any): void {
    const accessToken = data?.accessToken;
    const userData = data?.auditor;
    const sessionExpiration = data?.sessionExpiry ? new Date(data.sessionExpiry) : null;

    const updatedUserData = {
      ...userData,
      prefferedLanguage: userData?.prefferedLanguage || PrefferedLanguages?.EnglishUS,
    };

    if (!accessToken) return;

    this.localStorage.setItem(LocalStoragekeys.UserData, updatedUserData);
    this.localStorage.setItem(LocalStoragekeys.UserSessionExpiration, sessionExpiration?.toISOString());
    this.store.dispatch(setCredentials({ accessToken: accessToken || null, sessionExpiration }));
    this.store.dispatch(setUserDetails({
      id: updatedUserData?.id,
      userName: updatedUserData?.userName,
      email: updatedUserData?.email,
      profileRole: updatedUserData?.profileRole,
      billingRole: updatedUserData?.billingRole,
      prefferedLanguage: updatedUserData?.prefferedLanguage,
      timeZone: updatedUserData?.timeZone,
    }));
  }

  /** Map a failed login onto a user-facing message (server message first). */
  private messageFor(err: HttpErrorResponse): string {
    const body = err?.error;
    if (typeof body === 'string' && body.trim()) return body;
    if (body?.errorMessage) return body.errorMessage;
    if (err?.status === 0) return 'Cannot reach the server. Please try again.';
    return LOGIN_FAILED_MESSAGE;
  }
}
