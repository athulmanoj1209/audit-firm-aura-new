import { inject, Injectable } from '@angular/core';
import { CryptoService } from '@/app/core/utils/crypto.util';

export enum LocalStoragekeys {
  UserData = 'UserData',
  UserAccessToken = 'UserAccessToken',
  UserSessionExpiration = 'UserSessionExpiration'
}

@Injectable({
  providedIn: 'root',
})
export class Localstorage {

  cryptoService = inject(CryptoService);

  async setItem(key: LocalStoragekeys, value: any) {

    if (key === LocalStoragekeys.UserSessionExpiration) {
      localStorage.setItem(key, value);
      return;
    } else {
      const cryptoKey = await this.cryptoService.getCryptoKey();
      const encryptedPayload = await this.cryptoService.encrypt(cryptoKey, JSON.stringify(value));
      localStorage.setItem(key, JSON.stringify(encryptedPayload));
    }
  }

  async getItem(key: LocalStoragekeys): Promise<any> {
    const item = localStorage.getItem(key);
    if (!item) return null;
    if (key === LocalStoragekeys.UserSessionExpiration) {
      return item;
    }

    try {
      const cryptoKey = await this.cryptoService.getCryptoKey();
      const decryptedpayload = await this.cryptoService.decrypt(cryptoKey, JSON.parse(item));
      // setItem encrypts JSON.stringify(value) - ONE parse gives the value back.
      // (Parsing twice threw "is not valid JSON" for every object / token.)
      const value = JSON.parse(decryptedpayload);
      return this.parseIfJson(value);
    } catch (err) {
      // Unreadable entry (old format, tampered, other key): drop it instead of
      // breaking every caller - the next login writes it again.
      console.warn(`Localstorage: could not read '${key}', removing it.`, err);
      localStorage.removeItem(key);
      return null;
    }
  }

  // Older entries may have been stored double-encoded (a JSON string inside
  // the JSON); unwrap one more level only when it really is JSON.
  private parseIfJson(value: any): any {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    if (!(trimmed.startsWith('{') || trimmed.startsWith('['))) return value;
    try {
      return JSON.parse(trimmed);
    } catch {
      return value;
    }
  }

  removeItem(key: LocalStoragekeys) {
    localStorage.removeItem(key);
  }

}
