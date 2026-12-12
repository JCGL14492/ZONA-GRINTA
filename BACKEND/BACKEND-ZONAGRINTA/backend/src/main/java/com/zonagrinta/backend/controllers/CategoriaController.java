package com.zonagrinta.backend.controllers;

import com.zonagrinta.backend.entities.Categoria;
import com.zonagrinta.backend.services.CategoriaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@CrossOrigin("http://localhost:5173")
@RequestMapping("/api/categorias")
public class CategoriaController {

    private final CategoriaService categoriaService;

    public CategoriaController(CategoriaService categoriaService) {
        this.categoriaService = categoriaService;
    }

    @GetMapping
    public ResponseEntity<List<Categoria>> list() {
        return ResponseEntity.ok(categoriaService.findAll());
    }

    @GetMapping("/{idCategoria}")
    public ResponseEntity<Categoria> details(@PathVariable Integer idCategoria){
        Optional<Categoria> optionalCategoria = categoriaService.findById(idCategoria);
        if (optionalCategoria.isPresent()){
            return ResponseEntity.ok(optionalCategoria.orElseThrow());
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Categoria> create(@Valid @RequestBody Categoria categoria){
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(categoriaService.save(categoria));
    }

    @PutMapping("/{idCategoria}")
    public ResponseEntity<Categoria> update(
            @Valid @RequestBody Categoria categoria, @PathVariable Integer idCategoria) {
        Optional<Categoria> optionalCategoria = categoriaService.findById(idCategoria);

        if (optionalCategoria.isPresent()){
            Categoria categoriaDb = optionalCategoria.orElseThrow();

            categoriaDb.setNombreCategoria(categoria.getNombreCategoria());
            categoriaDb.setDescripcionCategoria(categoria.getDescripcionCategoria());

            return ResponseEntity.ok(categoriaService.save(categoriaDb));
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{idCategoria}")
    public ResponseEntity<Void> delete(@PathVariable Integer idCategoria) {
        if (categoriaService.existsById(idCategoria)) {
            categoriaService.deleteById(idCategoria);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
