package com.zonagrinta.backend.services;

import com.zonagrinta.backend.entities.Ciudad;
import com.zonagrinta.backend.entities.Cliente;
import com.zonagrinta.backend.repositories.CiudadRepository;
import com.zonagrinta.backend.repositories.ClienteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class ClienteServiceImp implements ClienteService {

    private final ClienteRepository clienteRepository;
    private final CiudadRepository ciudadRepository;

    public ClienteServiceImp(
            ClienteRepository clienteRepository,
            CiudadRepository ciudadRepository) {

        this.clienteRepository = clienteRepository;
        this.ciudadRepository = ciudadRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Cliente> findAll() {
        return clienteRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<Cliente> findById(Long idCliente) {
        return clienteRepository.findById(idCliente);
    }

    @Override
    public Cliente save(Cliente cliente) {

        // Validar que el documento no esté registrado
        validarDocumentoUnico(cliente);

        // Validar que el correo no esté registrado
        validarCorreoUnico(cliente);

        // Validar y recuperar la ciudad
        if (cliente.getCiudad() == null ||
                cliente.getCiudad().getIdCiudad() == null) {
            throw new RuntimeException("Debe seleccionar una ciudad válida.");
        }

        Ciudad ciudad = buscarCiudad(
                cliente.getCiudad().getIdCiudad()
        );

        cliente.setCiudad(ciudad);

        return clienteRepository.save(cliente);
    }

    @Override
    public void deleteById(Long idCliente) {
        clienteRepository.deleteById(idCliente);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsById(Long idCliente) {
        return clienteRepository.existsById(idCliente);
    }

    // Validar documento único
    private void validarDocumentoUnico(Cliente cliente) {

        boolean existe;

        if (cliente.getIdCliente() == null) {
            // Registro nuevo
            existe = clienteRepository.existsByDocumento(
                    cliente.getDocumento()
            );
        } else {
            // Actualización: excluir el mismo cliente
            existe = clienteRepository.existsByDocumentoAndIdClienteNot(
                    cliente.getDocumento(),
                    cliente.getIdCliente()
            );
        }

        if (existe) {
            throw new RuntimeException(
                    "Ya existe un cliente registrado con el documento: "
                            + cliente.getDocumento()
            );
        }
    }

    // Validar correo único
    private void validarCorreoUnico(Cliente cliente) {

        boolean existe;

        if (cliente.getIdCliente() == null) {
            // Registro nuevo
            existe = clienteRepository.existsByCorreo(
                    cliente.getCorreo()
            );
        } else {
            // Actualización: excluir el mismo cliente
            existe = clienteRepository.existsByCorreoAndIdClienteNot(
                    cliente.getCorreo(),
                    cliente.getIdCliente()
            );
        }

        if (existe) {
            throw new RuntimeException(
                    "Ya existe un cliente registrado con el correo: "
                            + cliente.getCorreo()
            );
        }
    }

    // Buscar ciudad por ID
    private Ciudad buscarCiudad(Long idCiudad) {

        return ciudadRepository.findById(idCiudad)
                .orElseThrow(() -> new RuntimeException(
                        "No existe una ciudad con el ID: " + idCiudad
                ));
    }
}
