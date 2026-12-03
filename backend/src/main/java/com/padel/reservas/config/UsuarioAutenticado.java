package com.padel.reservas.config;

/**
 * Representa la identidad mínima extraída del JWT stateless del usuario autenticado.
 * Se almacena en el SecurityContext de Spring Security durante la petición HTTP.
 */
public record UsuarioAutenticado(Integer id, String correo, String nombre) {
}
