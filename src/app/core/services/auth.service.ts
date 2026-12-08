import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Store } from '@ngrx/store';
import { clearCredentials, setCredentials } from '@/app/state/auth/auth.action';
import { selectAccessToken } from '@/app/state/auth/auth.selector';
import { catchError, firstValueFrom, Observable, of, takeWhile, tap } from 'rxjs';
import { clearUserDetails, setUserDetails } from '@/app/state/user/user.action';
import { CryptoService } from '../utils/crypto.util';
import { Localstorage, LocalStoragekeys } from '@/app/shared/services/localstorage.service';


@Injectable({
  providedIn: 'root',
})
export class AuthService {

  http = inject(HttpClient);
  store = inject(Store);
  cryptoService = inject(CryptoService);
  private readonly localStorage = inject(Localstorage);

  accessToken = this.store.selectSignal(selectAccessToken);
  

  constructor() { }

  async checkAuth(): Promise<Observable<any>> {
    
    const encryptedAccessToken = this.accessToken() ?? '';
    const decryptedAccessToken = await this.decryptAndVerifyAccessToken(encryptedAccessToken);

    return this.http.get(`${environment.apiBaseUrl}/Audit/get-profile`, {
      headers: {
        "Authorization": "Bearer " + decryptedAccessToken
      },
      withCredentials: true,
    })
      .pipe(
        tap((response: any) => {
          // Handle the response as needed, e.g., store user data or update state
          console.log('Authentication check successful:', response);
          const id = response?.data?.auditorId;
          const email = response?.data?.auditorEmail;
          const userName = response?.data?.auditorName;
          const timeZone = response?.data?.timeZone;
        
          this.store.dispatch(setUserDetails({ id, email, userName, timeZone }));
          return response;
        }),
        catchError((error) => {
          console.error('Authentication check failed:', error);
          return of(null); // lets app continue bootstrapping
        })
      )

  }

  /**
   * Called once on app start. The access token lives only in the NgRx store
   * (memory), so a page refresh loses it and the topbar shows "Login" even
   * though the HttpOnly refresh-token cookie is still valid. If a user was
   * logged in (UserData in local storage), ask GET /Audit/Refresh for a new
   * access token and put the token + user details back into the store.
   * If the refresh fails (cookie expired / logged out elsewhere), clear the
   * stale local data so the app shows logged out. Never throws, so it cannot
   * block bootstrapping.
   */
  async restoreSession(): Promise<void> {
    if (this.accessToken()) return;

    const userData = await this.localStorage.getItem(LocalStoragekeys.UserData);
    if (!userData) return; // nobody logged in on this browser - nothing to restore

    try {
      const response = await firstValueFrom(
        this.http.get<any>(`${environment.apiBaseUrl}/Audit/Refresh`, { withCredentials: true }),
      );
      const accessToken: string | null = response?.accessToken ?? null;
      if (!accessToken) throw new Error('No access token in refresh response');

      const rawExpiry = await this.localStorage.getItem(LocalStoragekeys.UserSessionExpiration);
      const sessionExpiration = rawExpiry ? new Date(rawExpiry) : null;

      this.store.dispatch(setCredentials({ accessToken, sessionExpiration }));
      this.store.dispatch(setUserDetails({
        id: userData?.id,
        userName: userData?.userName,
        email: userData?.email,
        profileRole: userData?.profileRole,
        billingRole: userData?.billingRole,
        prefferedLanguage: userData?.prefferedLanguage,
        timeZone: userData?.timeZone,
      }));
    } catch (err) {
      console.warn('Session could not be restored - showing as logged out.', err);
      this.store.dispatch(clearCredentials());
      this.store.dispatch(clearUserDetails());
      this.localStorage.removeItem(LocalStoragekeys.UserData);
      this.localStorage.removeItem(LocalStoragekeys.UserSessionExpiration);
    }
  }

  async decryptAndVerifyAccessToken(encryptedAccessToken: string): Promise<string | null> {
    if (!encryptedAccessToken) return null;
    const cryptoKey = await this.cryptoService.getCryptoKey();
    return await this.cryptoService.decrypt(cryptoKey, JSON.parse(encryptedAccessToken));
  }


}