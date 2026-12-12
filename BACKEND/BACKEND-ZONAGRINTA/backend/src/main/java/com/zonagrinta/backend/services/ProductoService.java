package com.zonagrinta.backend.services;

import com.zonagrinta.backend.entities.Producto;

import java.util.List;
import java.util.Optional;

public interface ProductoService {

    List<Producto> findAll();
    Optional<Producto> findById(Long idProducto);
    Producto save(Producto producto);
    void deleteById(Long idProducto);
    boolean existsById(Long idProducto);
}
