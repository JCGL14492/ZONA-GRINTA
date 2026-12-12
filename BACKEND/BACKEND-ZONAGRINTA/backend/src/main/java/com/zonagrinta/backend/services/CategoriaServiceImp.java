package com.zonagrinta.backend.services;

import com.zonagrinta.backend.entities.Categoria;
import com.zonagrinta.backend.repositories.CategoriaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class CategoriaServiceImp implements CategoriaService {
    private final CategoriaRepository categoriaRepository;

    public CategoriaServiceImp(CategoriaRepository categoriaRepository) {
        this.categoriaRepository = categoriaRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Categoria> findAll(){
        return categoriaRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<Categoria> findById(Integer idCategoria) {
        return categoriaRepository.findById(idCategoria);
    }

    @Override
    @Transactional
    public Categoria save(Categoria categoria) {
        return categoriaRepository.save(categoria);
    }

    @Override
    @Transactional
    public void deleteById(Integer idCategoria) {
        if (categoriaRepository.existsById(idCategoria)){
            categoriaRepository.deleteById(idCategoria);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsById(Integer idCategoria) {
        return categoriaRepository.existsById(idCategoria);
    }

}
