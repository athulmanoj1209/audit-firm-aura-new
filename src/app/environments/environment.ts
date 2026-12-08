import { EncryptionConfig } from "../core/models/encryption.model";

export const environment = {
  production: false,
  // API on plain http (launch profile "http") - same scheme as the Angular dev
  // server (http://localhost:4200), so both are the same site and the
  // refresh-token cookie is first-party (not blocked as third-party).
  apiBaseUrl: 'http://localhost:5251/api',

encryption: <EncryptionConfig>{
    encryptionenabled: true,
    decryptionenabled:true,
    urlPrefixes: ['/api/v1/Products'],
    aesKeyBase64: 'q83vV6Xc1k2Z7lP4mYt9sQ2xW8rJ0nF5uK3aD6bH9cE=',
  },
  };