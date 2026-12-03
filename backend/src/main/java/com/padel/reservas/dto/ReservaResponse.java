package com.padel.reservas.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;

/**
 * Representación JSON de una reserva.
 * Mantiene 'usuario_id' en snake_case para compatibilidad con el frontend React.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ReservaResponse(
        Integer id,
        @JsonProperty("usuario_id") Integer usuarioId,
        String fecha,
        String hora,
        String horaFin,
        Boolean esPasada
) {
}
