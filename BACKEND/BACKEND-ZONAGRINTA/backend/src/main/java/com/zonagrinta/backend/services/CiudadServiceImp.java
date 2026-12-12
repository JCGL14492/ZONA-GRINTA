package com.zonagrinta.backend.services;

import com.zonagrinta.backend.entities.Ciudad;
import com.zonagrinta.backend.entities.Departamento;
import com.zonagrinta.backend.repositories.CiudadRepository;
import com.zonagrinta.backend.repositories.DepartamentoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class CiudadServiceImp implements CiudadService {

    private final CiudadRepository ciudadRepository;
    private final DepartamentoRepository departamentoRepository;

    public CiudadServiceImp(
            CiudadRepository ciudadRepository,
            DepartamentoRepository departamentoRepository) {
        this.ciudadRepository = ciudadRepository;
        this.departamentoRepository = departamentoRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Ciudad> findAll() {
        return ciudadRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<Ciudad> findById(Long idCiudad) {
        return ciudadRepository.findById(idCiudad);
    }

    @Override
    @Transactional
    public Ciudad save(Ciudad ciudad) {
        Departamento departamento = buscarDepartamento(ciudad);
        ciudad.setDepartamento(departamento);
        return ciudadRepository.save(ciudad);
    }

    @Override
    @Transactional
    public void deleteById(Long idCiudad) {
        if (ciudadRepository.existsById(idCiudad)) {
            ciudadRepository.deleteById(idCiudad);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsById(Long idCiudad) {
        return ciudadRepository.existsById(idCiudad);
    }

    private Departamento buscarDepartamento(Ciudad ciudad) {

        if (ciudad.getDepartamento() == null
                || ciudad.getDepartamento().getIdDepartamento() == null) {
            throw new IllegalArgumentException(
                    "El departamento de la ciudad es obligatorio");
        }

        return departamentoRepository.findById(
                        ciudad.getDepartamento().getIdDepartamento())
                .orElseThrow(() -> new IllegalArgumentException(
                        "El departamento indicado no existe"));
    }

}
