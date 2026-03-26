/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  /** Optional. Mặc định: `{VITE_API_BASE_URL}/auth/login` */
  readonly VITE_AUTH_LOGIN_URL?: string;
  /** Optional. Mặc định: `{VITE_API_BASE_URL}/auth/refresh` */
  readonly VITE_AUTH_REFRESH_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
