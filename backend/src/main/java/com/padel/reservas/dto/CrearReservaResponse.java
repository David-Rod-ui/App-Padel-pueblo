package com.padel.reservas.dto;

/**
 * Respuesta de POST /api/reservas (HTTP 201 Created).
 */
public record CrearReservaResponse(String mensaje, ReservaResponse reserva) {
}
