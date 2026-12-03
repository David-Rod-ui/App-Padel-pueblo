package com.padel.reservas.dto;

import java.util.List;

/**
 * Respuesta de GET /api/reservas/mis-reservas.
 */
public record MisReservasResponse(List<ReservaResponse> reservas) {
}
