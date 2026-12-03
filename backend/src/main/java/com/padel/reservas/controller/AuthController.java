package com.padel.reservas.controller;

import com.padel.reservas.config.UsuarioAutenticado;
import com.padel.reservas.dto.AuthResponse;
import com.padel.reservas.dto.GoogleLoginRequest;
import com.padel.reservas.dto.PerfilResponse;
import com.padel.reservas.dto.UsuarioResponse;
import com.padel.reservas.exception.ApiException;
import com.padel.reservas.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Controlador REST de autenticación (/api/auth).
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/google")
    public ResponseEntity<AuthResponse> loginConGoogle(@RequestBody GoogleLoginRequest request) {
        String idToken = request != null ? request.obtenerTokenRecibido() : null;
        AuthResponse respuesta = authService.loginConGoogle(idToken);
        return ResponseEntity.ok(respuesta);
    }

    @GetMapping("/me")
    public ResponseEntity<PerfilResponse> obtenerPerfil(
            @AuthenticationPrincipal UsuarioAutenticado usuarioAutenticado
    ) {
        if (usuarioAutenticado == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "No autenticado.");
        }
        UsuarioResponse perfil = authService.obtenerPerfil(usuarioAutenticado.id());
        return ResponseEntity.ok(new PerfilResponse(perfil));
    }
}
