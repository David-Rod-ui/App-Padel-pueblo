package com.padel.reservas.dto;

/**
 * Representa un tramo horario concreto dentro de la respuesta de disponibilidad diaria.
 */
public record SlotDisponibilidadResponse(
        String hora,
        String horaFin,
        String estado,
        boolean esMia,
        Integer reservaId,
        String reservadoPor
) {
}
