package com.padel.reservas.service;

import com.padel.reservas.dto.DisponibilidadResponse;
import com.padel.reservas.dto.ReservaResponse;
import com.padel.reservas.dto.SlotDisponibilidadResponse;
import com.padel.reservas.entity.Reserva;
import com.padel.reservas.entity.Usuario;
import com.padel.reservas.exception.ApiException;
import com.padel.reservas.repository.ReservaRepository;
import com.padel.reservas.repository.UsuarioRepository;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Servicio con toda la lógica de negocio de reservas de la pista municipal:
 * cálculo de tramos horarios, bloqueo de fechas pasadas, prevención de reservas
 * duplicadas (409 Conflict) y verificación de propiedad al cancelar (403 Forbidden).
 */
@Service
public class ReservaService {

    private static final DateTimeFormatter FORMATO_FECHA = DateTimeFormatter.ofPattern("yyyy-MM-dd");
    private static final DateTimeFormatter FORMATO_HORA = DateTimeFormatter.ofPattern("HH:mm");

    private final ReservaRepository reservaRepository;
    private final UsuarioRepository usuarioRepository;
    private final int duracionMinutos;
    private final LocalTime horaApertura;
    private final LocalTime horaCierre;
    private final ZoneId zonaHoraria;

    public ReservaService(
            ReservaRepository reservaRepository,
            UsuarioRepository usuarioRepository,
            @Value("${app.slots.duration-minutes:90}") int duracionMinutos,
            @Value("${app.slots.opening-time:09:00}") String openingTime,
            @Value("${app.slots.closing-time:22:30}") String closingTime,
            @Value("${app.slots.timezone:Europe/Madrid}") String timezone
    ) {
        this.reservaRepository = reservaRepository;
        this.usuarioRepository = usuarioRepository;
        this.duracionMinutos = duracionMinutos;
        this.horaApertura = LocalTime.parse(openingTime, FORMATO_HORA);
        this.horaCierre = LocalTime.parse(closingTime, FORMATO_HORA);
        this.zonaHoraria = ZoneId.of(timezone);
    }

    /**
     * Devuelve todos los tramos horarios configurados para una fecha, indicando
     * si cada bloque está disponible, ocupado o ya ha pasado.
     */
    @Transactional(readOnly = true)
    public DisponibilidadResponse obtenerDisponibilidad(String fechaTexto, Integer usuarioAutenticadoId) {
        LocalDate fecha = parsearFecha(fechaTexto);
        List<Reserva> reservasDelDia = reservaRepository.obtenerReservasPorFecha(fecha);

        // Indexamos las reservas existentes por hora de inicio para consultarlas rápido
        Map<LocalTime, Reserva> reservasPorHora = new HashMap<>();
        for (Reserva reserva : reservasDelDia) {
            reservasPorHora.put(reserva.getHora(), reserva);
        }

        List<LocalTime> horasInicio = generarHorasDeInicio();
        List<SlotDisponibilidadResponse> tramos = new ArrayList<>();

        for (LocalTime horaInicio : horasInicio) {
            LocalTime horaFin = horaInicio.plusMinutes(duracionMinutos);
            String horaTexto = horaInicio.format(FORMATO_HORA);
            String horaFinTexto = horaFin.format(FORMATO_HORA);

            Reserva reservaExistente = reservasPorHora.get(horaInicio);
            boolean yaPaso = esFechaHoraPasada(fecha, horaInicio);

            if (reservaExistente != null) {
                boolean esMia = usuarioAutenticadoId != null
                        && reservaExistente.getUsuario().getId().equals(usuarioAutenticadoId);

                // Por privacidad, solo devolvemos el reservaId si pertenece al usuario autenticado
                Integer reservaId = esMia ? reservaExistente.getId() : null;
                String reservadoPor = esMia
                        ? "Tú"
                        : obtenerPrimerNombre(reservaExistente.getUsuario().getNombre());

                tramos.add(new SlotDisponibilidadResponse(
                        horaTexto,
                        horaFinTexto,
                        "ocupada",
                        esMia,
                        reservaId,
                        reservadoPor
                ));
            } else {
                String estado = yaPaso ? "pasada" : "disponible";
                tramos.add(new SlotDisponibilidadResponse(
                        horaTexto,
                        horaFinTexto,
                        estado,
                        false,
                        null,
                        null
                ));
            }
        }

        return new DisponibilidadResponse(
                fecha.format(FORMATO_FECHA),
                duracionMinutos,
                zonaHoraria.getId(),
                tramos
        );
    }

    /**
     * Lista todas las reservas del usuario autenticado indicando hora de fin y si ya pasaron.
     */
    @Transactional(readOnly = true)
    public List<ReservaResponse> obtenerMisReservas(Integer usuarioId) {
        List<Reserva> reservas = reservaRepository.obtenerReservasPorUsuario(usuarioId);
        List<ReservaResponse> resultado = new ArrayList<>();

        for (Reserva reserva : reservas) {
            String fechaTexto = reserva.getFecha().format(FORMATO_FECHA);
            String horaTexto = reserva.getHora().format(FORMATO_HORA);
            String horaFinTexto = reserva.getHora().plusMinutes(duracionMinutos).format(FORMATO_HORA);
            boolean esPasada = esFechaHoraPasada(reserva.getFecha(), reserva.getHora());

            resultado.add(new ReservaResponse(
                    reserva.getId(),
                    reserva.getUsuario().getId(),
                    fechaTexto,
                    horaTexto,
                    horaFinTexto,
                    esPasada
            ));
        }

        return resultado;
    }

    /**
     * Valida formato, tramo horario y que no esté en el pasado antes de insertar en PostgreSQL.
     * Si dos vecinos reservan a la vez, la restricción UNIQUE (fecha, hora) lanza
     * DataIntegrityViolationException y devolvemos HTTP 409 Conflict.
     */
    @Transactional
    public ReservaResponse crearReserva(Integer usuarioId, String fechaTexto, String horaTexto) {
        LocalDate fecha = parsearFecha(fechaTexto);
        LocalTime hora = parsearHora(horaTexto);

        if (!esTramoConfigurado(hora)) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "La hora seleccionada no corresponde a un tramo horario válido de la pista."
            );
        }

        if (esFechaHoraPasada(fecha, hora)) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "No se pueden realizar reservas en fechas u horas pasadas."
            );
        }

        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Usuario no encontrado."));

        Reserva nuevaReserva = new Reserva(usuario, fecha, hora);

        try {
            // saveAndFlush fuerza el INSERT inmediato para capturar la violación UNIQUE (23505) aquí
            Reserva guardada = reservaRepository.saveAndFlush(nuevaReserva);
            return new ReservaResponse(
                    guardada.getId(),
                    usuario.getId(),
                    guardada.getFecha().format(FORMATO_FECHA),
                    guardada.getHora().format(FORMATO_HORA),
                    null,
                    null
            );
        } catch (DataIntegrityViolationException ex) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "La pista ya está reservada en esa fecha y hora."
            );
        }
    }

    /**
     * Cancela una reserva comprobando existencia (404), propiedad (403) y que sea futura (400).
     */
    @Transactional
    public void cancelarReserva(Integer reservaId, Integer usuarioId) {
        if (reservaId == null || reservaId <= 0) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "El parámetro id debe ser un número entero positivo."
            );
        }

        Reserva reserva = reservaRepository.buscarPorIdConUsuario(reservaId)
                .orElseThrow(() -> new ApiException(
                        HttpStatus.NOT_FOUND,
                        "La reserva solicitada no existe."
                ));

        // Regla de seguridad: un vecino solo puede cancelar sus propias reservas
        if (!reserva.getUsuario().getId().equals(usuarioId)) {
            throw new ApiException(
                    HttpStatus.FORBIDDEN,
                    "No tienes permiso para cancelar la reserva de otro vecino."
            );
        }

        if (esFechaHoraPasada(reserva.getFecha(), reserva.getHora())) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "No se puede cancelar una reserva que ya ha pasado."
            );
        }

        reservaRepository.delete(reserva);
    }

    private List<LocalTime> generarHorasDeInicio() {
        List<LocalTime> tramos = new ArrayList<>();
        int inicioMinutos = horaApertura.getHour() * 60 + horaApertura.getMinute();
        int cierreMinutos = horaCierre.getHour() * 60 + horaCierre.getMinute();

        for (int actual = inicioMinutos; actual + duracionMinutos <= cierreMinutos; actual += duracionMinutos) {
            tramos.add(LocalTime.of(actual / 60, actual % 60));
        }

        return tramos;
    }

    private boolean esTramoConfigurado(LocalTime hora) {
        List<LocalTime> tramosValidos = generarHorasDeInicio();
        return tramosValidos.contains(hora);
    }

    private boolean esFechaHoraPasada(LocalDate fecha, LocalTime hora) {
        ZonedDateTime ahoraEnZona = ZonedDateTime.now(zonaHoraria);
        LocalDate hoy = ahoraEnZona.toLocalDate();
        LocalTime horaActual = ahoraEnZona.toLocalTime();

        if (fecha.isBefore(hoy)) {
            return true;
        }
        if (fecha.isAfter(hoy)) {
            return false;
        }
        return !hora.isAfter(horaActual);
    }

    private LocalDate parsearFecha(String fechaTexto) {
        if (fechaTexto == null || !fechaTexto.trim().matches("^\\d{4}-\\d{2}-\\d{2}$")) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "La fecha debe tener el formato YYYY-MM-DD."
            );
        }
        try {
            return LocalDate.parse(fechaTexto.trim(), FORMATO_FECHA);
        } catch (DateTimeParseException ex) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "La fecha indicada no existe en el calendario."
            );
        }
    }

    private LocalTime parsearHora(String horaTexto) {
        if (horaTexto == null || !horaTexto.trim().matches("^([01]\\d|2[0-3]):[0-5]\\d$")) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "La hora debe tener el formato HH:MM."
            );
        }
        try {
            return LocalTime.parse(horaTexto.trim(), FORMATO_HORA);
        } catch (DateTimeParseException ex) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "La hora debe tener el formato HH:MM."
            );
        }
    }

    private String obtenerPrimerNombre(String nombreCompleto) {
        if (nombreCompleto == null || nombreCompleto.isBlank()) {
            return "un vecino";
        }
        return nombreCompleto.trim().split("\\s+")[0];
    }
}
