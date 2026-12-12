package com.zonagrinta.backend.controllers;

import com.zonagrinta.backend.entities.Rol;
import com.zonagrinta.backend.services.RolService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@CrossOrigin("http://localhost:5173")
@RequestMapping("/api/roles")
public class RolController {

    private final RolService rolService;

    public RolController(RolService rolService) {
        this.rolService = rolService;
    }

    @GetMapping
    public ResponseEntity<List<Rol>> list() {
        return ResponseEntity.ok(rolService.findAll());
    }

    @GetMapping("/{idRol}")
    public ResponseEntity<Rol> details(@PathVariable Integer idRol){
        Optional<Rol> optionalRol = rolService.findById(idRol);
        if (optionalRol.isPresent()){
            return ResponseEntity.ok(optionalRol.orElseThrow());
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Rol> create(@Valid @RequestBody Rol rol){
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(rolService.save(rol));
    }

    @PutMapping("/{idRol}")
    public ResponseEntity<Rol> update(
            @Valid @RequestBody Rol rol, @PathVariable Integer idRol) {
        Optional<Rol> optionalRol = rolService.findById(idRol);

        if (optionalRol.isPresent()){
            Rol rolDb = optionalRol.orElseThrow();

            rolDb.setNombreRol(rol.getNombreRol());
            rolDb.setDescripcionRol(rol.getDescripcionRol());

            return ResponseEntity.ok(rolService.save(rolDb));
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{idRol}")
    public ResponseEntity<Void> delete(@PathVariable Integer idRol) {
        if (rolService.existsById(idRol)) {
            rolService.deleteById(idRol);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
