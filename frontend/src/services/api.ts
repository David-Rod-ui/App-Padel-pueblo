/**
 * Cliente HTTP centralizado para comunicarse con la API REST del backend Spring Boot.
 * Adjunta automáticamente el token JWT en `Authorization: Bearer <token>`
 * (priorizando el JWT de sesión real y usando el token provisional si está definido).
 */
import { PROVISIONAL_API_TOKEN } from '../config/provisionalAuth';
import {
  AuthResponse,
  DisponibilidadResponse,
  ReservaUsuario,
  Usuario,
} from '../types';

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const TOKEN_STORAGE_KEY = 'padel_jwt_token';

export class ApiError extends Error {
  public readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function getStoredToken(): string | null {
  const tokenLocal = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (tokenLocal) {
    return tokenLocal;
  }
  // TODO: Reemplazar clave provisional por flujo real de autenticación
  return PROVISIONAL_API_TOKEN || null;
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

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

export const api = {
  loginConGoogle(idToken: string): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/google', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    });
  },

  obtenerPerfil(): Promise<{ usuario: Usuario }> {
    return request<{ usuario: Usuario }>('/auth/me');
  },

  obtenerDisponibilidad(fecha: string): Promise<DisponibilidadResponse> {
    return request<DisponibilidadResponse>(
      `/reservas/disponibilidad?fecha=${encodeURIComponent(fecha)}`
    );
  },

  obtenerMisReservas(): Promise<{ reservas: ReservaUsuario[] }> {
    return request<{ reservas: ReservaUsuario[] }>('/reservas/mis-reservas');
  },

  crearReserva(fecha: string, hora: string): Promise<{ mensaje: string }> {
    return request<{ mensaje: string }>('/reservas', {
      method: 'POST',
      body: JSON.stringify({ fecha, hora }),
    });
  },

  cancelarReserva(id: number): Promise<{ mensaje: string }> {
    return request<{ mensaje: string }>(`/reservas/${id}`, {
      method: 'DELETE',
    });
  },
};
