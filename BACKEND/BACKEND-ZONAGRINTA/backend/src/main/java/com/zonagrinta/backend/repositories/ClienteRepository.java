
package com.zonagrinta.backend.repositories;

import com.zonagrinta.backend.entities.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {

    // Validaciones para creación
    boolean existsByDocumento(String documento);

    boolean existsByCorreo(String correo);

    // Validaciones para actualización
    boolean existsByDocumentoAndIdClienteNot(String documento, Long idCliente);

    boolean existsByCorreoAndIdClienteNot(String correo, Long idCliente);
}
