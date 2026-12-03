package com.padel.reservas.controller;

import com.padel.reservas.config.UsuarioAutenticado;
import com.padel.reservas.dto.CrearReservaRequest;
import com.padel.reservas.dto.CrearReservaResponse;
import com.padel.reservas.dto.DisponibilidadResponse;
import com.padel.reservas.dto.MensajeResponse;
import com.padel.reservas.dto.MisReservasResponse;
import com.padel.reservas.dto.ReservaResponse;
import com.padel.reservas.exception.ApiException;
import com.padel.reservas.service.ReservaService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Controlador REST de reservas de la pista municipal (/api/reservas).
 * Mantiene exactamente las mismas rutas y estructuras JSON esperadas por el frontend React.
 */
@RestController
@RequestMapping("/api/reservas")
public class ReservaController {

    private final ReservaService reservaService;

    public ReservaController(ReservaService reservaService) {
        this.reservaService = reservaService;
    }

    @GetMapping("/disponibilidad")
    public ResponseEntity<DisponibilidadResponse> obtenerDisponibilidad(
            @RequestParam(name = "fecha", required = false) String fecha,
            @AuthenticationPrincipal UsuarioAutenticado usuarioAutenticado
    ) {
        Integer usuarioId = usuarioAutenticado != null ? usuarioAutenticado.id() : null;
        DisponibilidadResponse respuesta = reservaService.obtenerDisponibilidad(fecha, usuarioId);
        return ResponseEntity.ok(respuesta);
    }

    @GetMapping("/mis-reservas")
    public ResponseEntity<MisReservasResponse> obtenerMisReservas(
            @AuthenticationPrincipal UsuarioAutenticado usuarioAutenticado
    ) {
        if (usuarioAutenticado == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Debes iniciar sesión para ver tus reservas.");
        }
        List<ReservaResponse> reservas = reservaService.obtenerMisReservas(usuarioAutenticado.id());
        return ResponseEntity.ok(new MisReservasResponse(reservas));
    }

    @PostMapping
    public ResponseEntity<CrearReservaResponse> crearReserva(
            @Valid @RequestBody CrearReservaRequest request,
            @AuthenticationPrincipal UsuarioAutenticado usuarioAutenticado
    ) {
        if (usuarioAutenticado == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Debes iniciar sesión para reservar la pista.");
        }
        ReservaResponse reserva = reservaService.crearReserva(
                usuarioAutenticado.id(),
                request.fecha(),
                request.hora()
        );
        CrearReservaResponse respuesta = new CrearReservaResponse(
                "Reserva confirmada correctamente.",
                reserva
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(respuesta);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<MensajeResponse> cancelarReserva(
            @PathVariable("id") Integer id,
            @AuthenticationPrincipal UsuarioAutenticado usuarioAutenticado
    ) {
        if (usuarioAutenticado == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Debes iniciar sesión para cancelar una reserva.");
        }
        reservaService.cancelarReserva(id, usuarioAutenticado.id());
        return ResponseEntity.ok(new MensajeResponse("Reserva cancelada correctamente."));
    }
}
