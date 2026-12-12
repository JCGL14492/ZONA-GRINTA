
package com.zonagrinta.backend.repositories;

import com.zonagrinta.backend.entities.Pago;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PagoRepository extends JpaRepository<Pago, Long> {

    Optional<Pago> findByFactura_IdFactura(Long idFactura);
}
