package com.padel.reservas.service;

import com.padel.reservas.config.UsuarioAutenticado;
import com.padel.reservas.entity.Usuario;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Servicio encargado de generar y validar los tokens JWT stateless propios de la API.
 */
@Service
public class JwtService {

    private final SecretKey claveFirma;
    private final long expiracionMs;

    public JwtService(
            @Value("${app.jwt.secret}") String secreto,
            @Value("${app.jwt.expiration-ms}") long expiracionMs
    ) {
        this.claveFirma = construirClaveHmac(secreto);
        this.expiracionMs = expiracionMs;
    }

    /**
     * Genera un token JWT firmado con HS256 que contiene id, correo y nombre del usuario.
     */
    public String generarToken(Usuario usuario) {
        Date ahora = new Date();
        Date expiracion = new Date(ahora.getTime() + expiracionMs);

        return Jwts.builder()
                .subject(String.valueOf(usuario.getId()))
                .claim("id", usuario.getId())
                .claim("correo", usuario.getCorreo())
                .claim("nombre", usuario.getNombre())
                .issuedAt(ahora)
                .expiration(expiracion)
                .signWith(claveFirma)
                .compact();
    }

    /**
     * Valida la firma y caducidad del JWT y devuelve el usuario autenticado.
     * Devuelve null si el token es inválido o ha caducado.
     */
    public UsuarioAutenticado extraerUsuarioDesdeToken(String token) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(claveFirma)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();

            Integer id = claims.get("id", Integer.class);
            String correo = claims.get("correo", String.class);
            String nombre = claims.get("nombre", String.class);

            if (id == null || correo == null || correo.isBlank()) {
                return null;
            }

            return new UsuarioAutenticado(id, correo, nombre != null ? nombre : "");
        } catch (JwtException | IllegalArgumentException ex) {
            return null;
        }
    }

    /**
     * Deriva siempre una clave exacta de 256 bits (SHA-256) a partir de JWT_SECRET
     * para garantizar compatibilidad con HS256 independientemente de la longitud del secreto.
     */
    private SecretKey construirClaveHmac(String secreto) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(secreto.getBytes(StandardCharsets.UTF_8));
            return Keys.hmacShaKeyFor(hash);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("No se pudo inicializar SHA-256 para JWT", ex);
        }
    }
}
