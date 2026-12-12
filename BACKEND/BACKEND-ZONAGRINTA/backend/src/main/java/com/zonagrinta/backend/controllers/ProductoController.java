package com.zonagrinta.backend.controllers;

import com.zonagrinta.backend.entities.Producto;
import com.zonagrinta.backend.services.ProductoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@CrossOrigin("http://localhost:5173")
@RequestMapping("/api/productos")
public class ProductoController {

    private final ProductoService productoService;

    public ProductoController(ProductoService productoService) {
        this.productoService = productoService;
    }

    @GetMapping
    public ResponseEntity<List<Producto>> list() {
        return ResponseEntity.ok(productoService.findAll());
    }

    @GetMapping("/{idProducto}")
    public ResponseEntity<Producto> details(
            @PathVariable Long idProducto) {

        Optional<Producto> optionalProducto =
                productoService.findById(idProducto);

        if (optionalProducto.isPresent()) {
            return ResponseEntity.ok(optionalProducto.orElseThrow());
        }

        return ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Producto> create(
            @Valid @RequestBody Producto producto) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(productoService.save(producto));
    }

    @PutMapping("/{idProducto}")
    public ResponseEntity<Producto> update(
            @Valid @RequestBody Producto producto,
            @PathVariable Long idProducto) {

        Optional<Producto> optionalProducto =
                productoService.findById(idProducto);

        if (optionalProducto.isPresent()) {

            Producto productoDb = optionalProducto.orElseThrow();

            productoDb.setNombreProducto(producto.getNombreProducto());
            productoDb.setCategoria(producto.getCategoria());
            productoDb.setDescripcionProducto(producto.getDescripcionProducto());
            productoDb.setPrecioProducto(producto.getPrecioProducto());
            productoDb.setStock(producto.getStock());

            return ResponseEntity.ok(productoService.save(productoDb));
        }

        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{idProducto}")
    public ResponseEntity<Void> delete(
            @PathVariable Long idProducto) {

        if (productoService.existsById(idProducto)) {
            productoService.deleteById(idProducto);
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.notFound().build();
    }
}
