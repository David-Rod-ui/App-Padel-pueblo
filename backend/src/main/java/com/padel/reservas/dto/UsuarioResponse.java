package com.padel.reservas.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.padel.reservas.entity.Usuario;

/**
 * DTO público de usuario. Mantiene 'fecha_registro' en snake_case para
 * compatibilidad exacta con el frontend React.
 */
public record UsuarioResponse(
        Integer id,
        String correo,
        String nombre,
        @JsonProperty("fecha_registro") String fechaRegistro
) {
    public static UsuarioResponse desdeEntidad(Usuario usuario) {
        String fechaTexto = usuario.getFechaRegistro() != null
                ? usuario.getFechaRegistro().toString()
                : "";
        return new UsuarioResponse(
                usuario.getId(),
                usuario.getCorreo(),
                usuario.getNombre(),
                fechaTexto
        );
    }
}
