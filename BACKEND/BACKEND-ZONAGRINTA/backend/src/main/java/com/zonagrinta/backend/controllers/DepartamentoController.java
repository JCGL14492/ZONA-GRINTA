package com.zonagrinta.backend.controllers;

import com.zonagrinta.backend.entities.Departamento;
import com.zonagrinta.backend.services.DepartamentoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@CrossOrigin("http://localhost:5173")
@RequestMapping("/api/departamentos")
public class DepartamentoController {

    private final DepartamentoService departamentoService;

    public DepartamentoController(DepartamentoService departamentoService) {
        this.departamentoService = departamentoService;
    }

    @GetMapping
    public ResponseEntity<List<Departamento>> list() {
        return ResponseEntity.ok(departamentoService.findAll());
    }

    @GetMapping("/{idDepartamento}")
    public ResponseEntity<Departamento> details(@PathVariable Integer idDepartamento){
        Optional<Departamento>
                optionalDepartamento = departamentoService.findById(idDepartamento);
        if (optionalDepartamento.isPresent()){
            return ResponseEntity.ok(optionalDepartamento.orElseThrow());
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Departamento> create(
            @Valid @RequestBody Departamento departamento){
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(departamentoService.save(departamento));
    }

    @PutMapping("/{idDepartamento}")
    public ResponseEntity<Departamento> update(
            @Valid @RequestBody Departamento departamento, @PathVariable Integer idDepartamento) {
        Optional<Departamento> optionalDepartamento = departamentoService.findById(idDepartamento);

        if (optionalDepartamento.isPresent()){
            Departamento departamentoDb = optionalDepartamento.orElseThrow();

            departamentoDb.setNombreDepartamento(departamento.getNombreDepartamento());

            return ResponseEntity.ok(departamentoService.save(departamentoDb));
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{idDepartamento}")
    public ResponseEntity<Void> delete(@PathVariable Integer idDepartamento) {
        if (departamentoService.existsById(idDepartamento)) {
            departamentoService.deleteById(idDepartamento);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
