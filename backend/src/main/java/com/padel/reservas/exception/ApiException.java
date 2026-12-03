package com.padel.reservas.exception;

import org.springframework.http.HttpStatus;

/**
 * Excepción controlada de negocio o validación que transporta el código HTTP exacto
 * (400, 401, 403, 404, 409, etc.) y un mensaje claro en español para el cliente.
 */
public class ApiException extends RuntimeException {

    private final HttpStatus status;

    public ApiException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
