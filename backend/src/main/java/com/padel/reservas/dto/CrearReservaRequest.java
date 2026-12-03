package com.padel.reservas.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * Petición para crear una nueva reserva (POST /api/reservas).
 */
public record CrearReservaRequest(
        @NotBlank(message = "La fecha debe tener el formato YYYY-MM-DD.")
        String fecha,

        @NotBlank(message = "La hora debe tener el formato HH:MM.")
        String hora
) {
}
