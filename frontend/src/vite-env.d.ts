/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_GOOGLE_CLIENT_ID?: string;
  readonly VITE_CLAVE_RESERVA?: string;
  readonly VITE_PROVISIONAL_JWT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
