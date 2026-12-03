/**
 * Tipos TypeScript que representan los datos intercambiados con la API REST.
 */

// Datos del usuario autenticado (tabla `usuarios` en PostgreSQL)
export interface Usuario {
  id: number;
  correo: string;
  nombre: string;
  fecha_registro: string;
}

// Estado posible de cada tramo horario de la pista
export type EstadoSlot = 'disponible' | 'ocupada' | 'pasada';

// Información de un tramo horario concreto devuelta por GET /api/reservas/disponibilidad
export interface SlotDisponibilidad {
  hora: string;
  horaFin: string;
  estado: EstadoSlot;
  esMia: boolean;
  reservaId: number | null;
  reservadoPor: string | null;
}

// Respuesta completa de la disponibilidad de un día
export interface DisponibilidadResponse {
  fecha: string;
  duracionMinutos: number;
  zonaHoraria: string;
  tramos: SlotDisponibilidad[];
}

// Reserva perteneciente al usuario autenticado (GET /api/reservas/mis-reservas)
export interface ReservaUsuario {
  id: number;
  usuario_id: number;
  fecha: string;
  hora: string;
  horaFin: string;
  esPasada: boolean;
}

// Respuesta de inicio de sesión exitoso (POST /api/auth/google)
export interface AuthResponse {
  token: string;
  usuario: Usuario;
}
