/**
 * Configuración provisional de acceso en el frontend para agilizar pruebas de integración.
 */

// TODO: Reemplazar clave provisional por flujo real de autenticación
export const CLAVE_RESERVA_PROVISIONAL =
  import.meta.env.VITE_CLAVE_RESERVA || 'FRAMON-2026';

// TODO: Reemplazar clave provisional por flujo real de autenticación
export const PROVISIONAL_API_TOKEN =
  import.meta.env.VITE_PROVISIONAL_JWT || '';

const CLAVE_VALIDADA_STORAGE_KEY = 'framonpadel_clave_validada';

export function esClaveReservaValida(claveIntroducida: string): boolean {
  return (
    claveIntroducida.trim().toUpperCase() ===
    CLAVE_RESERVA_PROVISIONAL.trim().toUpperCase()
  );
}

export function obtenerClaveValidada(): boolean {
  return localStorage.getItem(CLAVE_VALIDADA_STORAGE_KEY) === 'true';
}

export function guardarClaveValidada(validada: boolean): void {
  if (validada) {
    localStorage.setItem(CLAVE_VALIDADA_STORAGE_KEY, 'true');
  } else {
    localStorage.removeItem(CLAVE_VALIDADA_STORAGE_KEY);
  }
}
