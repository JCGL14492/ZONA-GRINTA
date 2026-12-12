package com.zonagrinta.backend.services;

import com.zonagrinta.backend.entities.Rol;
import com.zonagrinta.backend.repositories.RolRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class RolServiceImp implements RolService {
    private final RolRepository rolRepository;

    public RolServiceImp(RolRepository rolRepository) {
        this.rolRepository = rolRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Rol> findAll(){
        return rolRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<Rol> findById(Integer idRol) {
        return rolRepository.findById(idRol);
    }

    @Override
    @Transactional
    public Rol save(Rol rol) {
        return rolRepository.save(rol);
    }

    @Override
    @Transactional
    public void deleteById(Integer idRol) {
        if (rolRepository.existsById(idRol)){
            rolRepository.deleteById(idRol);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsById(Integer idRol) {
        return rolRepository.existsById(idRol);
    }

}
