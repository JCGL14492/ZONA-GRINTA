package com.zonagrinta.backend.services;

import com.zonagrinta.backend.entities.Categoria;

import java.util.List;
import java.util.Optional;

public interface CategoriaService {

    List<Categoria> findAll();
    Optional<Categoria> findById(Integer idCategoria);
    Categoria save(Categoria categoria);
    void deleteById(Integer idCategoria);
    boolean existsById(Integer idCategoria);
}
