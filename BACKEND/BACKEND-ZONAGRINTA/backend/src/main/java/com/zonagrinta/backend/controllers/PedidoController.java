package com.zonagrinta.backend.controllers;

import com.zonagrinta.backend.dtos.VentaRequest;
import com.zonagrinta.backend.dtos.VentaResponse;
import com.zonagrinta.backend.services.PedidoService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@CrossOrigin("http://localhost:5173")
@RequestMapping("/api/pedidos")
public class PedidoController {

    private final PedidoService pedidoService;

    public PedidoController(PedidoService pedidoService) {
        this.pedidoService = pedidoService;
    }

    // Registrar una venta
    @PostMapping("/venta")
    public ResponseEntity<VentaResponse> registrarVenta(
            @Valid @RequestBody VentaRequest ventaRequest) {

        VentaResponse response =
                pedidoService.registrarVenta(ventaRequest);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // Consultar una venta por su ID
    @GetMapping("/{idPedido:\\d+}")
    public ResponseEntity<VentaResponse> consultarVenta(
            @PathVariable Long idPedido) {

        VentaResponse response =
                pedidoService.consultarVenta(idPedido);

        return ResponseEntity.ok(response);
    }
}
