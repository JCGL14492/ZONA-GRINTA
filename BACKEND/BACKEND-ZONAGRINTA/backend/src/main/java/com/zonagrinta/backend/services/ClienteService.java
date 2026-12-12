package com.zonagrinta.backend.services;

import com.zonagrinta.backend.entities.Cliente;

import java.util.List;
import java.util.Optional;

public interface ClienteService {

    List<Cliente> findAll();
    Optional<Cliente> findById(Long idCliente);
    Cliente save(Cliente cliente);
    void deleteById(Long idCliente);
    boolean existsById(Long idCliente);
}
