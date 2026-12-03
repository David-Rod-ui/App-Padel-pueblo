package com.padel.reservas.config;

import com.padel.reservas.service.JwtService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Collections;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Filtro HTTP que se ejecuta una vez por petición para leer la cabecera
 * "Authorization: Bearer <jwt>". Si el token es válido, registra al usuario
 * en el contexto de Spring Security sin usar sesiones en memoria.
 */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;

    public JwtAuthenticationFilter(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        String cabeceraAuth = request.getHeader("Authorization");

        if (cabeceraAuth != null && cabeceraAuth.startsWith("Bearer ")) {
            String token = cabeceraAuth.substring(7).trim();
            if (!token.isEmpty()) {
                UsuarioAutenticado usuario = jwtService.extraerUsuarioDesdeToken(token);
                if (usuario != null) {
                    UsernamePasswordAuthenticationToken authentication =
                            new UsernamePasswordAuthenticationToken(usuario, null, Collections.emptyList());
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                }
            }
        }

        filterChain.doFilter(request, response);
    }
}
