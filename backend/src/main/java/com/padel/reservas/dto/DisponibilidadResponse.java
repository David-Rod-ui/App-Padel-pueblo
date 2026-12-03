package com.padel.reservas.dto;

import java.util.List;

/**
 * Respuesta de GET /api/reservas/disponibilidad?fecha=YYYY-MM-DD.
 */
public record DisponibilidadResponse(
        String fecha,
        int duracionMinutos,
        String zonaHoraria,
        List<SlotDisponibilidadResponse> tramos
) {
}
