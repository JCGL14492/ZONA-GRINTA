package com.zonagrinta.backend.repositories;

import com.zonagrinta.backend.entities.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {
}
