package com.zonagrinta.backend.services;

import com.zonagrinta.backend.entities.Categoria;
import com.zonagrinta.backend.entities.Producto;
import com.zonagrinta.backend.repositories.CategoriaRepository;
import com.zonagrinta.backend.repositories.ProductoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class ProductoServiceImp implements ProductoService {

    private final ProductoRepository productoRepository;
    private final CategoriaRepository categoriaRepository;

    public ProductoServiceImp(
            ProductoRepository productoRepository,
            CategoriaRepository categoriaRepository) {
        this.productoRepository = productoRepository;
        this.categoriaRepository = categoriaRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Producto> findAll() {
        return productoRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<Producto> findById(Long idProducto) {
        return productoRepository.findById(idProducto);
    }

    @Override
    @Transactional
    public Producto save(Producto producto) {

        validarStock(producto);
        Categoria categoria = buscarCategoria(producto);
        producto.setCategoria(categoria);
        actualizarEstado(producto);
        return productoRepository.save(producto);
    }

    @Override
    @Transactional
    public void deleteById(Long idProducto) {
        if (productoRepository.existsById(idProducto)) {
            productoRepository.deleteById(idProducto);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsById(Long idProducto) {
        return productoRepository.existsById(idProducto);
    }

    private Categoria buscarCategoria(Producto producto) {

        if (producto.getCategoria() == null
                || producto.getCategoria().getIdCategoria() == null) {
            throw new IllegalArgumentException(
                    "La categoría del producto es obligatoria");
        }

        return categoriaRepository.findById(
                        producto.getCategoria().getIdCategoria())
                .orElseThrow(() -> new IllegalArgumentException(
                        "La categoría indicada no existe"));
    }

    private void validarStock(Producto producto) {

        if (producto.getStock() == null) {
            throw new IllegalArgumentException(
                    "El stock es obligatorio");
        }

        if (producto.getStock() < 0) {
            throw new IllegalArgumentException(
                    "El stock no puede ser negativo");
        }
    }

    private void actualizarEstado(Producto producto) {

        if (producto.getStock() == 0) {
            producto.setEstadoProducto("Agotado");
        } else {
            producto.setEstadoProducto("Disponible");
        }
    }
}
