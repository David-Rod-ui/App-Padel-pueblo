package com.padel.reservas.dto;

/**
 * Respuesta de POST /api/auth/google con el JWT stateless y el perfil del usuario.
 */
public record AuthResponse(String token, UsuarioResponse usuario) {
}
