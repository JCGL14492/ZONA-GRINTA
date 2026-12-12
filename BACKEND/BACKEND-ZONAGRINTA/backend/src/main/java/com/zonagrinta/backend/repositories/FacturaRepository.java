package com.zonagrinta.backend.repositories;

import com.zonagrinta.backend.entities.Factura;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface FacturaRepository extends JpaRepository<Factura, Long> {

    Optional<Factura> findByPedido_IdPedido(Long idPedido);
}
