package com.zonagrinta.backend.services;

import com.zonagrinta.backend.entities.Rol;

import java.util.List;
import java.util.Optional;

public interface RolService {

    List<Rol> findAll();
    Optional<Rol> findById(Integer idRol);
    Rol save(Rol rol);
    void deleteById(Integer idRol);
    boolean existsById(Integer idRol);
}
