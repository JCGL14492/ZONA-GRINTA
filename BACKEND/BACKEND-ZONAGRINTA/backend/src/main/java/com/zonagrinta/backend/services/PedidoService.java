package com.zonagrinta.backend.services;

import com.zonagrinta.backend.dtos.VentaRequest;
import com.zonagrinta.backend.dtos.VentaResponse;

public interface PedidoService {

    VentaResponse registrarVenta(VentaRequest ventaRequest);

    VentaResponse consultarVenta(Long idPedido);
}