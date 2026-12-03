package com.padel.reservas.repository;

import com.padel.reservas.entity.Reserva;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * Repositorio JPA para la tabla 'reservas'.
 * Se utiliza JOIN FETCH sobre 'usuario' para evitar LazyInitializationException
 * al tener spring.jpa.open-in-view=false y eliminar consultas N+1.
 */
public interface ReservaRepository extends JpaRepository<Reserva, Integer> {

    // Carga todas las reservas de un día concreto ordenadas de primera a última hora, trayendo ya el nombre del vecino de cada franja para pintar la cuadrícula en React.

    @Query("SELECT r FROM Reserva r JOIN FETCH r.usuario WHERE r.fecha = :fecha ORDER BY r.hora ASC")
    List<Reserva> obtenerReservasPorFecha(@Param("fecha") LocalDate fecha);

    // Busca el historial o las reservas activas de un vecino concreto (para su sección "Mis reservas").

    @Query("SELECT r FROM Reserva r JOIN FETCH r.usuario WHERE r.usuario.id = :usuarioId ORDER BY r.fecha ASC, r.hora ASC")
    List<Reserva> obtenerReservasPorUsuario(@Param("usuarioId") Integer usuarioId);

    // Busca una reserva por su ID devolviendo un Optional<Reserva> (para evitar NullPointerException si no existe) junto con el dueño de esa reserva, útil para comprobar antes de borrarla si quien intenta cancelarla es realmente quien la reservó.

    @Query("SELECT r FROM Reserva r JOIN FETCH r.usuario WHERE r.id = :id")
    Optional<Reserva> buscarPorIdConUsuario(@Param("id") Integer id);
}
