package com.zonagrinta.backend.services;

import com.zonagrinta.backend.entities.Ciudad;

import java.util.List;
import java.util.Optional;

public interface CiudadService {

    List<Ciudad> findAll();
    Optional<Ciudad> findById(Long idCiudad);
    Ciudad save(Ciudad ciudad);
    void deleteById(Long idCiudad);
    boolean existsById(Long idCiudad);
}
