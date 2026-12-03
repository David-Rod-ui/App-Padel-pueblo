package com.padel.reservas.repository;

import com.padel.reservas.entity.Usuario;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * En Spring Data JPA, tú únicamente declaras la interfaz heredando de JpaRepository, 
 * y Spring genera la implementación dinámicamente en memoria en tiempo de ejecución cuando arranca el servidor.
 * 
 * Repositorio JPA para la tabla 'usuarios'.
 */
public interface UsuarioRepository extends JpaRepository<Usuario, Integer> {

    Optional<Usuario> findByCorreo(String correo);
}
