
package com.zonagrinta.backend.services;

import com.zonagrinta.backend.dtos.UsuarioRequest;
import com.zonagrinta.backend.dtos.UsuarioResponse;
import com.zonagrinta.backend.dtos.UsuarioUpdateRequest;

import java.util.List;
import java.util.Optional;

public interface UsuarioService {

    List<UsuarioResponse> findAll();
    Optional<UsuarioResponse> findById(Long idUsuario);
    UsuarioResponse save(UsuarioRequest usuarioRequest);
    UsuarioResponse update(Long idUsuario, UsuarioUpdateRequest usuarioRequest);
    void deleteById(Long idUsuario);
    boolean existsById(Long idUsuario);
    Optional<UsuarioResponse> login(String nombreUsuario, String password);
}
