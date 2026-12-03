package com.padel.reservas.service;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import com.padel.reservas.dto.AuthResponse;
import com.padel.reservas.dto.UsuarioResponse;
import com.padel.reservas.entity.Usuario;
import com.padel.reservas.exception.ApiException;
import com.padel.reservas.repository.UsuarioRepository;
import java.io.IOException;
import java.security.GeneralSecurityException;
import java.util.Collections;
import java.util.Optional;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Servicio de autenticación con Google Sign-In (OAuth 2.0 / OIDC).
 * Verifica el ID Token de Google, da de alta o actualiza al usuario en PostgreSQL
 * y emite un JWT stateless reutilizable por la web y la futura app Android.
 */
@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);
    private static final Pattern PATRON_CORREO = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$");

    private final UsuarioRepository usuarioRepository;
    private final JwtService jwtService;
    private final String googleClientId;
    private final GoogleIdTokenVerifier googleVerifier;

    public AuthService(
            UsuarioRepository usuarioRepository,
            JwtService jwtService,
            @Value("${app.google.client-id:}") String googleClientId
    ) {
        this.usuarioRepository = usuarioRepository;
        this.jwtService = jwtService;
        this.googleClientId = googleClientId != null ? googleClientId.trim() : "";
        this.googleVerifier = new GoogleIdTokenVerifier.Builder(
                new NetHttpTransport(),
                GsonFactory.getDefaultInstance()
        )
                .setAudience(Collections.singletonList(this.googleClientId))
                .build();
    }

    @Transactional
    public AuthResponse loginConGoogle(String idTokenRecibido) {
        if (googleClientId.isEmpty()) {
            throw new ApiException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "GOOGLE_CLIENT_ID no está configurado en el servidor."
            );
        }

        if (idTokenRecibido == null || idTokenRecibido.isBlank()) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "El token de Google (idToken) es obligatorio."
            );
        }

        // 1. Verificación criptográfica del token contra las claves públicas de Google
        GoogleIdToken.Payload payload = verificarTokenGoogle(idTokenRecibido);

        String correoRaw = payload.getEmail();
        Boolean correoVerificado = payload.getEmailVerified();

        if (correoRaw == null || correoRaw.isBlank()) {
            throw new ApiException(
                    HttpStatus.UNAUTHORIZED,
                    "No se pudo obtener el correo electrónico de la cuenta de Google."
            );
        }

        if (Boolean.FALSE.equals(correoVerificado)) {
            throw new ApiException(
                    HttpStatus.UNAUTHORIZED,
                    "Tu cuenta de Google debe tener el correo electrónico verificado."
            );
        }

        String correo = normalizarYValidarCorreo(correoRaw);
        String nombre = normalizarNombre((String) payload.get("name"), correo);

        // 2. Alta automática o actualización del nombre si el vecino ya existía
        Usuario usuario = guardarOActualizarUsuario(correo, nombre);

        // 3. Emisión del JWT stateless de nuestra API
        String jwt = jwtService.generarToken(usuario);
        return new AuthResponse(jwt, UsuarioResponse.desdeEntidad(usuario));
    }

    @Transactional(readOnly = true)
    public UsuarioResponse obtenerPerfil(Integer usuarioId) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Usuario no encontrado."));
        return UsuarioResponse.desdeEntidad(usuario);
    }

    private GoogleIdToken.Payload verificarTokenGoogle(String idToken) {
        try {
            GoogleIdToken googleIdToken = googleVerifier.verify(idToken);
            if (googleIdToken == null) {
                throw new ApiException(
                        HttpStatus.UNAUTHORIZED,
                        "El token de Google no es válido o ha caducado."
                );
            }
            return googleIdToken.getPayload();
        } catch (GeneralSecurityException | IOException | IllegalArgumentException ex) {
            log.warn("Fallo al verificar el ID Token de Google: {}", ex.getMessage());
            throw new ApiException(
                    HttpStatus.UNAUTHORIZED,
                    "El token de Google no es válido o ha caducado."
            );
        }
    }

    private Usuario guardarOActualizarUsuario(String correo, String nombre) {
        Optional<Usuario> existente = usuarioRepository.findByCorreo(correo);
        if (existente.isPresent()) {
            Usuario usuario = existente.get();
            usuario.setNombre(nombre);
            return usuarioRepository.save(usuario);
        }
        Usuario nuevoUsuario = new Usuario(correo, nombre);
        return usuarioRepository.save(nuevoUsuario);
    }

    private String normalizarYValidarCorreo(String correoRaw) {
        String correo = correoRaw.trim().toLowerCase();
        if (correo.length() > 150 || !PATRON_CORREO.matcher(correo).matches()) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "El formato del correo electrónico no es válido."
            );
        }
        return correo;
    }

    private String normalizarNombre(String nombreRaw, String correoFallback) {
        String base = (nombreRaw != null && !nombreRaw.isBlank())
                ? nombreRaw.trim()
                : correoFallback.split("@")[0];

        if (base.length() > 100) {
            return base.substring(0, 100);
        }
        return base;
    }
}
