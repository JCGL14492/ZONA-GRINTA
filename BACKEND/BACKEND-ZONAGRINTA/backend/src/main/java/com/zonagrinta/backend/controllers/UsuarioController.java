package com.zonagrinta.backend.controllers;

import com.zonagrinta.backend.dtos.LoginRequest;
import com.zonagrinta.backend.dtos.UsuarioRequest;
import com.zonagrinta.backend.dtos.UsuarioResponse;
import com.zonagrinta.backend.dtos.UsuarioUpdateRequest;
import com.zonagrinta.backend.services.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin("http://localhost:5173")
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    // Consultar todos los usuarios.
    @GetMapping
    public ResponseEntity<List<UsuarioResponse>> list() {
        List<UsuarioResponse> usuarios = usuarioService.findAll();
        return ResponseEntity.ok(usuarios);
    }

    // Consultar un usuario por su ID.
    @GetMapping("/{idUsuario}")
    public ResponseEntity<UsuarioResponse> details(
            @PathVariable Long idUsuario) {

        return usuarioService.findById(idUsuario)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Registrar un nuevo usuario.
    @PostMapping
    public ResponseEntity<UsuarioResponse> create(
            @Valid @RequestBody UsuarioRequest usuarioRequest) {

        UsuarioResponse usuarioGuardado =
                usuarioService.save(usuarioRequest);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(usuarioGuardado);
    }

    @PostMapping("/login")
    public ResponseEntity<UsuarioResponse> login(
            @Valid @RequestBody LoginRequest loginRequest) {

        return usuarioService.login(
                        loginRequest.getNombreUsuario(),
                        loginRequest.getPassword()
                )
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(HttpStatus.UNAUTHORIZED).build());
    }

    // Actualizar un usuario existente.
    @PutMapping("/{idUsuario}")
    public ResponseEntity<UsuarioResponse> update(
            @PathVariable Long idUsuario,
            @Valid @RequestBody UsuarioUpdateRequest usuarioRequest) {

        UsuarioResponse usuarioActualizado =
                usuarioService.update(idUsuario, usuarioRequest);

        return ResponseEntity.ok(usuarioActualizado);
    }

    // Eliminar un usuario.
    @DeleteMapping("/{idUsuario}")
    public ResponseEntity<Void> delete(
            @PathVariable Long idUsuario) {

        usuarioService.deleteById(idUsuario);

        return ResponseEntity.noContent().build();
    }
}
