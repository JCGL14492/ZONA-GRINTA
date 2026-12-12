package com.zonagrinta.backend.services;

import com.zonagrinta.backend.entities.Departamento;

import java.util.List;
import java.util.Optional;

public interface DepartamentoService {

    List<Departamento> findAll();
    Optional<Departamento> findById(Integer idDepartamento);
    Departamento save(Departamento departamento);
    void deleteById(Integer idDepartamento);
    boolean existsById(Integer idDepartamento);
}
