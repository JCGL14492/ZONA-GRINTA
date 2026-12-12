package com.zonagrinta.backend.services;

import com.zonagrinta.backend.entities.Departamento;
import com.zonagrinta.backend.repositories.DepartamentoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class DepartamentoServiceImp implements DepartamentoService {
    private final DepartamentoRepository departamentoRepository;

    public DepartamentoServiceImp(DepartamentoRepository departamentoRepository) {
        this.departamentoRepository = departamentoRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Departamento> findAll(){
        return departamentoRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<Departamento> findById(Integer idDepartamento) {
        return departamentoRepository.findById(idDepartamento);
    }

    @Override
    @Transactional
    public Departamento save(Departamento departamento) {
        return departamentoRepository.save(departamento);
    }

    @Override
    @Transactional
    public void deleteById(Integer idDepartamento) {
        if (departamentoRepository.existsById(idDepartamento)){
            departamentoRepository.deleteById(idDepartamento);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsById(Integer idDepartamento) {
        return departamentoRepository.existsById(idDepartamento);
    }

}
