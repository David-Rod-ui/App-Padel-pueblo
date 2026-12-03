package com.padel.reservas.dto;

/**
 * Respuesta de GET /api/health para monitorización del servicio y PostgreSQL.
 */
public record HealthResponse(String status, String database) {
}
