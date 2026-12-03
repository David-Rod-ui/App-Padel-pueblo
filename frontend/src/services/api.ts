/**
 * Cliente HTTP centralizado para comunicarse con la API REST del backend.
 * Adjunta automáticamente el token JWT en `Authorization: Bearer <token>`
 * y convierte cualquier respuesta HTTP de error en una excepción `ApiError`.
 */
import {
  AuthResponse,
  DisponibilidadResponse,
  ReservaUsuario,
  Usuario,
} from '../types';

// URL base de la API (en Docker usa /api y Nginx hace de proxy al backend)
const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const TOKEN_STORAGE_KEY = 'padel_jwt_token';

/**
 * Error HTTP tipado que incluye el código de estado devuelto por la API (400, 401, 403, 409...).
 */
export class ApiError extends Error {
  public readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/**
 * Lee el token JWT guardado en el navegador.
 */
export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

/**
 * Guarda o elimina el token JWT en `localStorage`.
 */
export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

/**
 * Función genérica de petición HTTP con `fetch`.
 * Gestiona cabeceras JSON, autenticación Bearer y parseo de mensajes de error en español.
 */
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = (await response.json().catch(() => ({}))) as { error?: string };

  if (!response.ok) {
    throw new ApiError(
      data.error || 'No se pudo completar la solicitud. Inténtalo de nuevo.',
      response.status
    );
  }

  return data as T;
}

// Métodos públicos que consume el resto de la aplicación React
export const api = {
  /** Envía el ID Token de Google al backend para obtener nuestro JWT de sesión */
  loginConGoogle(idToken: string): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    });
  },

  /** Obtiene el perfil del usuario correspondiente al JWT guardado */
  obtenerPerfil(): Promise<{ usuario: Usuario }> {
    return request<{ usuario: Usuario }>('/auth/me');
  },

  /** Consulta los tramos horarios libres y ocupados para una fecha YYYY-MM-DD */
  obtenerDisponibilidad(fecha: string): Promise<DisponibilidadResponse> {
    return request<DisponibilidadResponse>(
      `/reservas/disponibilidad?fecha=${encodeURIComponent(fecha)}`
    );
  },

  /** Recupera las reservas (próximas y pasadas) del usuario autenticado */
  obtenerMisReservas(): Promise<{ reservas: ReservaUsuario[] }> {
    return request<{ reservas: ReservaUsuario[] }>('/reservas/mis-reservas');
  },

  /** Solicita la reserva de un tramo horario concreto */
  crearReserva(fecha: string, hora: string): Promise<{ mensaje: string }> {
    return request<{ mensaje: string }>('/reservas', {
      method: 'POST',
      body: JSON.stringify({ fecha, hora }),
    });
  },

  /** Cancela una reserva propia indicando su ID */
  cancelarReserva(id: number): Promise<{ mensaje: string }> {
    return request<{ mensaje: string }>(`/reservas/${id}`, {
      method: 'DELETE',
    });
  },
};
