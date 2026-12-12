package com.zonagrinta.backend.controllers;

import com.zonagrinta.backend.entities.Ciudad;
import com.zonagrinta.backend.services.CiudadService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@CrossOrigin("http://localhost:5173")
@RequestMapping("/api/ciudades")
public class CiudadController {

    private final CiudadService ciudadService;


    public CiudadController(CiudadService ciudadService) {
        this.ciudadService = ciudadService;
    }

    @GetMapping
    public ResponseEntity<List<Ciudad>> list() {
        return ResponseEntity.ok(ciudadService.findAll());
    }

    @GetMapping("/{idCiudad}")
    public ResponseEntity<Ciudad> details(
            @PathVariable Long idCiudad) {

        Optional<Ciudad> optionalCiudad =
                ciudadService.findById(idCiudad);

        if (optionalCiudad.isPresent()) {
            return ResponseEntity.ok(optionalCiudad.orElseThrow());
        }

        return ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Ciudad> create(
            @Valid @RequestBody Ciudad ciudad) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ciudadService.save(ciudad));
    }

    @PutMapping("/{idCiudad}")
    public ResponseEntity<Ciudad> update(
            @Valid @RequestBody Ciudad ciudad,
            @PathVariable Long idCiudad) {

        Optional<Ciudad> optionalCiudad =
                ciudadService.findById(idCiudad);

        if (optionalCiudad.isPresent()) {

            Ciudad ciudadDb = optionalCiudad.orElseThrow();

            ciudadDb.setNombreCiudad(ciudad.getNombreCiudad());
            ciudadDb.setDepartamento(ciudad.getDepartamento());

            return ResponseEntity.ok(ciudadService.save(ciudadDb));
        }

        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{idCiudad}")
    public ResponseEntity<Void> delete(
            @PathVariable Long idCiudad) {

        if (ciudadService.existsById(idCiudad)) {
            ciudadService.deleteById(idCiudad);
            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.notFound().build();
    }
}
