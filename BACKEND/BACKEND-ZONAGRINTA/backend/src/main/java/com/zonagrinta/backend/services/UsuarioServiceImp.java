package com.zonagrinta.backend.services;

import com.zonagrinta.backend.dtos.UsuarioRequest;
import com.zonagrinta.backend.dtos.UsuarioResponse;
import com.zonagrinta.backend.dtos.UsuarioUpdateRequest;
import com.zonagrinta.backend.entities.Rol;
import com.zonagrinta.backend.entities.Usuario;
import com.zonagrinta.backend.repositories.RolRepository;
import com.zonagrinta.backend.repositories.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.regex.Pattern;

@Service
public class UsuarioServiceImp implements UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioServiceImp(
            UsuarioRepository usuarioRepository,
            RolRepository rolRepository,
            PasswordEncoder passwordEncoder) {

        this.usuarioRepository = usuarioRepository;
        this.rolRepository = rolRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional(readOnly = true)
    public List<UsuarioResponse> findAll() {

        return usuarioRepository.findAll()
                .stream()
                .map(this::convertirAResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<UsuarioResponse> findById(Long idUsuario) {

        return usuarioRepository.findById(idUsuario)
                .map(this::convertirAResponse);
    }

    @Override
    @Transactional
    public UsuarioResponse save(UsuarioRequest usuarioRequest) {

        if (usuarioRequest == null) {
            throw new IllegalArgumentException(
                    "Los datos del usuario no pueden ser nulos");
        }

        validarDatosUsuario(
                usuarioRequest.getNombreUsuario(),
                usuarioRequest.getCorreo(),
                usuarioRequest.getIdRol()
        );

        validarPassword(usuarioRequest.getPassword());

        if (usuarioRepository.existsByCorreo(
                usuarioRequest.getCorreo().trim())) {

            throw new IllegalArgumentException(
                    "El correo electrónico ya está registrado");
        }

        Rol rol = buscarRol(usuarioRequest.getIdRol());

        Usuario usuario = new Usuario();

        usuario.setRol(rol);
        usuario.setNombreUsuario(
                usuarioRequest.getNombreUsuario().trim());
        usuario.setCorreo(usuarioRequest.getCorreo().trim());
        usuario.setPassword(
                passwordEncoder.encode(usuarioRequest.getPassword())
        );
        usuario.setActivo(usuarioRequest.isActivo());

        Usuario usuarioGuardado = usuarioRepository.save(usuario);

        return convertirAResponse(usuarioGuardado);
    }

    @Override
    @Transactional
    public UsuarioResponse update(
            Long idUsuario,
            UsuarioUpdateRequest usuarioRequest) {

        if (usuarioRequest == null) {
            throw new IllegalArgumentException(
                    "Los datos del usuario no pueden ser nulos");
        }

        validarDatosUsuario(
                usuarioRequest.getNombreUsuario(),
                usuarioRequest.getCorreo(),
                usuarioRequest.getIdRol()
        );

        Usuario usuarioExistente = usuarioRepository
                .findById(idUsuario)
                .orElseThrow(() -> new IllegalArgumentException(
                        "El usuario que desea actualizar no existe"));

        if (usuarioRepository.existsByCorreoAndIdUsuarioNot(
                usuarioRequest.getCorreo().trim(), idUsuario)) {

            throw new IllegalArgumentException(
                    "El correo electrónico pertenece a otro usuario");
        }

        Rol rol = buscarRol(usuarioRequest.getIdRol());

        usuarioExistente.setRol(rol);
        usuarioExistente.setNombreUsuario(
                usuarioRequest.getNombreUsuario().trim());
        usuarioExistente.setCorreo(usuarioRequest.getCorreo().trim());
        usuarioExistente.setActivo(usuarioRequest.isActivo());

        // Si se proporciona una nueva contraseña, se cifra.
        // Si viene vacía o nula, se conserva la contraseña anterior.
        if (usuarioRequest.getPassword() != null
                && !usuarioRequest.getPassword().isBlank()) {

            validarPassword(usuarioRequest.getPassword());

            usuarioExistente.setPassword(
                    passwordEncoder.encode(usuarioRequest.getPassword())
            );
        }

        Usuario usuarioActualizado =
                usuarioRepository.save(usuarioExistente);

        return convertirAResponse(usuarioActualizado);
    }

    @Override
    @Transactional
    public void deleteById(Long idUsuario) {

        if (!usuarioRepository.existsById(idUsuario)) {
            throw new IllegalArgumentException(
                    "El usuario que desea eliminar no existe");
        }

        usuarioRepository.deleteById(idUsuario);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsById(Long idUsuario) {
        return usuarioRepository.existsById(idUsuario);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<UsuarioResponse> login(
            String nombreUsuario,
            String password) {

        if (nombreUsuario == null || nombreUsuario.isBlank()
                || password == null || password.isBlank()) {
            return Optional.empty();
        }

        return usuarioRepository
                .findByNombreUsuario(nombreUsuario.trim())
                .filter(usuario -> usuario.isActivo())
                .filter(usuario ->
                        passwordEncoder.matches(
                                password,
                                usuario.getPassword()
                        )
                )
                .map(this::convertirAResponse);
    }


    // Busca el rol y comprueba que exista en la base de datos.
    private Rol buscarRol(Integer idRol) {

        if (idRol == null) {
            throw new IllegalArgumentException(
                    "El rol es obligatorio");
        }

        return rolRepository.findById(idRol)
                .orElseThrow(() -> new IllegalArgumentException(
                        "El rol seleccionado no existe"));
    }

    // Convierte la entidad Usuario en UsuarioResponse.
    private UsuarioResponse convertirAResponse(Usuario usuario) {

        UsuarioResponse response = new UsuarioResponse();

        response.setIdUsuario(usuario.getIdUsuario());
        response.setIdRol(usuario.getRol().getIdRol());
        response.setNombreRol(usuario.getRol().getNombreRol());
        response.setNombreUsuario(usuario.getNombreUsuario());
        response.setCorreo(usuario.getCorreo());
        response.setActivo(usuario.isActivo());

        return response;
    }

    // Validaciones generales del usuario.
    private void validarDatosUsuario(
            String nombreUsuario,
            String correo,
            Integer idRol) {

        if (nombreUsuario == null || nombreUsuario.isBlank()) {
            throw new IllegalArgumentException(
                    "El nombre del usuario es obligatorio");
        }

        if (nombreUsuario.trim().length() > 50) {
            throw new IllegalArgumentException(
                    "El nombre no puede superar los 50 caracteres");
        }

        if (correo == null || correo.isBlank()) {
            throw new IllegalArgumentException(
                    "El correo electrónico es obligatorio");
        }

        correo = correo.trim();

        if (correo.length() > 100) {
            throw new IllegalArgumentException(
                    "El correo no puede superar los 100 caracteres");
        }

        String regexCorreo =
                "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$";

        if (!Pattern.matches(regexCorreo, correo)) {
            throw new IllegalArgumentException(
                    "El formato del correo electrónico no es válido");
        }

        if (idRol == null) {
            throw new IllegalArgumentException(
                    "El usuario debe tener un rol asignado");
        }
    }

    // Validaciones de contraseña.
    private void validarPassword(String password) {

        if (password == null || password.isBlank()) {
            throw new IllegalArgumentException(
                    "La contraseña es obligatoria");
        }

        if (password.length() < 8) {
            throw new IllegalArgumentException(
                    "La contraseña debe tener al menos 8 caracteres");
        }
    }
}
