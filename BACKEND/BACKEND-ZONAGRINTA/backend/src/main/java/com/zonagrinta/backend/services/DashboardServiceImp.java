package com.zonagrinta.backend.services;

import com.zonagrinta.backend.dtos.DashboardResponse;
import com.zonagrinta.backend.repositories.PedidoRepository;
import com.zonagrinta.backend.repositories.ProductoRepository;
import com.zonagrinta.backend.repositories.ClienteRepository;
import com.zonagrinta.backend.repositories.UsuarioRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class DashboardServiceImp implements DashboardService {

    private final PedidoRepository pedidoRepository;
    private final ProductoRepository productoRepository;
    private final ClienteRepository clienteRepository;
    private final UsuarioRepository usuarioRepository;

    public DashboardServiceImp(
            PedidoRepository pedidoRepository,
            ProductoRepository productoRepository,
            ClienteRepository clienteRepository,
            UsuarioRepository usuarioRepository) {

        this.pedidoRepository = pedidoRepository;
        this.productoRepository = productoRepository;
        this.clienteRepository = clienteRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    public DashboardResponse obtenerResumen() {

        return new DashboardResponse(
                pedidoRepository.count(),
                productoRepository.count(),
                clienteRepository.count(),
                usuarioRepository.count()
        );
    }
}
