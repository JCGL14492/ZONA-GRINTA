package com.zonagrinta.backend.repositories;

import com.zonagrinta.backend.entities.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    boolean existsByCorreo(String correo);

    boolean existsByCorreoAndIdUsuarioNot(String correo, Long idUsuario);

    Optional<Usuario> findByNombreUsuario(String nombreUsuario);
}
