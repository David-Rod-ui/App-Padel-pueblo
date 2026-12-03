package com.padel.reservas.dto;

/**
 * Petición de inicio de sesión con Google Sign-In.
 * Acepta 'idToken' (estándar de nuestra API) o 'credential' (alias del SDK de Google).
 */
public record GoogleLoginRequest(String idToken, String credential) {

    public String obtenerTokenRecibido() {
        if (idToken != null && !idToken.isBlank()) {
            return idToken.trim();
        }
        if (credential != null && !credential.isBlank()) {
            return credential.trim();
        }
        return null;
    }
}
