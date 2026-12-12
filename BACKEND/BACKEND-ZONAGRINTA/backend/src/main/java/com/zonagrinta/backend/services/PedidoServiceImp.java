package com.zonagrinta.backend.services;

import com.zonagrinta.backend.dtos.DetalleVentaRequest;
import com.zonagrinta.backend.dtos.DetalleVentaResponse;
import com.zonagrinta.backend.dtos.VentaRequest;
import com.zonagrinta.backend.dtos.VentaResponse;

import com.zonagrinta.backend.entities.Cliente;
import com.zonagrinta.backend.entities.Pedido;
import com.zonagrinta.backend.entities.DetallePedido;
import com.zonagrinta.backend.entities.Producto;
import com.zonagrinta.backend.entities.Factura;
import com.zonagrinta.backend.entities.Pago;

import com.zonagrinta.backend.exceptions.StockInsuficienteException;
import com.zonagrinta.backend.repositories.ClienteRepository;
import com.zonagrinta.backend.repositories.PedidoRepository;
import com.zonagrinta.backend.repositories.DetallePedidoRepository;
import com.zonagrinta.backend.repositories.ProductoRepository;
import com.zonagrinta.backend.repositories.FacturaRepository;
import com.zonagrinta.backend.repositories.PagoRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class PedidoServiceImp implements PedidoService {

    private final ClienteRepository clienteRepository;
    private final PedidoRepository pedidoRepository;
    private final DetallePedidoRepository detallePedidoRepository;
    private final ProductoRepository productoRepository;
    private final FacturaRepository facturaRepository;
    private final PagoRepository pagoRepository;

    public PedidoServiceImp(
            ClienteRepository clienteRepository,
            PedidoRepository pedidoRepository,
            DetallePedidoRepository detallePedidoRepository,
            ProductoRepository productoRepository,
            FacturaRepository facturaRepository,
            PagoRepository pagoRepository) {

        this.clienteRepository = clienteRepository;
        this.pedidoRepository = pedidoRepository;
        this.detallePedidoRepository = detallePedidoRepository;
        this.productoRepository = productoRepository;
        this.facturaRepository = facturaRepository;
        this.pagoRepository = pagoRepository;
    }

    @Override
    @Transactional
    public VentaResponse registrarVenta(VentaRequest ventaRequest) {

        // 1. Validar cliente
        Cliente cliente = clienteRepository.findById(
                ventaRequest.getIdCliente()
        ).orElseThrow(() ->
                new RuntimeException("El cliente no existe")
        );

        // 2. Validar lista de productos
        if (ventaRequest.getDetalles() == null ||
                ventaRequest.getDetalles().isEmpty()) {

            throw new RuntimeException(
                    "La venta debe contener al menos un producto"
            );
        }

        // 3. Evitar productos repetidos en diferentes líneas
        Set<Long> productosRegistrados = new HashSet<>();

        for (DetalleVentaRequest detalle : ventaRequest.getDetalles()) {

            if (detalle.getIdProducto() == null) {
                throw new RuntimeException(
                        "El ID del producto es obligatorio"
                );
            }

            if (detalle.getCantidad() == null ||
                    detalle.getCantidad() <= 0) {

                throw new RuntimeException(
                        "La cantidad debe ser mayor que cero"
                );
            }

            if (!productosRegistrados.add(detalle.getIdProducto())) {

                throw new RuntimeException(
                        "No se permite repetir un producto en la venta"
                );
            }
        }

        // 4. Crear pedido
        LocalDateTime fechaActual = LocalDateTime.now();

        Pedido pedido = new Pedido();
        pedido.setCliente(cliente);
        pedido.setFechaPedido(fechaActual);
        pedido.setEstadoPedido("Entregado");
        pedido.setTotalPedido(BigDecimal.ZERO);

        pedido = pedidoRepository.save(pedido);

        BigDecimal totalVenta = BigDecimal.ZERO;

        List<DetalleVentaResponse> detallesResponse =
                new ArrayList<>();

        // 5. Procesar productos y detalles de venta
        for (DetalleVentaRequest detalleRequest :
                ventaRequest.getDetalles()) {

            Producto producto = productoRepository
                    .buscarProductoParaVenta(
                            detalleRequest.getIdProducto()
                    )
                    .orElseThrow(() ->
                            new RuntimeException(
                                    "No existe el producto con ID: "
                                            + detalleRequest.getIdProducto()
                            )
                    );

            Long stockActual = producto.getStock();
            Long cantidadVenta =
                    detalleRequest.getCantidad().longValue();

            // 6. Validar stock disponible
            if (stockActual < cantidadVenta) {
                throw new StockInsuficienteException(
                        "Stock insuficiente para el producto: "
                                + producto.getNombreProducto()
                                + ". Stock disponible: " + stockActual
                                + ". Cantidad solicitada: " + cantidadVenta
                );
            }

            // 7. Calcular precios desde la base de datos
            BigDecimal precioUnitario =
                    producto.getPrecioProducto();

            BigDecimal subtotal = precioUnitario.multiply(
                    BigDecimal.valueOf(cantidadVenta)
            );

            totalVenta = totalVenta.add(subtotal);

            // 8. Registrar detalle del pedido
            DetallePedido detallePedido = new DetallePedido();

            detallePedido.setPedido(pedido);
            detallePedido.setProducto(producto);
            detallePedido.setCantidad(
                    detalleRequest.getCantidad()
            );
            detallePedido.setPrecioUnitario(precioUnitario);
            detallePedido.setSubtotal(subtotal);

            detallePedidoRepository.save(detallePedido);

            // 9. Descontar inventario
            Long nuevoStock = stockActual - cantidadVenta;

            producto.setStock(nuevoStock);

            if (nuevoStock == 0) {
                producto.setEstadoProducto("Agotado");
            } else {
                producto.setEstadoProducto("Disponible");
            }

            productoRepository.save(producto);

            // 10. Construir respuesta del detalle
            DetalleVentaResponse detalleResponse =
                    new DetalleVentaResponse();

            detalleResponse.setIdProducto(
                    producto.getIdProducto()
            );

            detalleResponse.setNombreProducto(
                    producto.getNombreProducto()
            );

            detalleResponse.setCantidad(
                    detalleRequest.getCantidad()
            );

            detalleResponse.setPrecioUnitario(
                    precioUnitario
            );

            detalleResponse.setSubtotal(subtotal);

            detallesResponse.add(detalleResponse);
        }

        // 11. Actualizar total del pedido
        pedido.setTotalPedido(totalVenta);
        pedidoRepository.save(pedido);

        // 12. Generar factura
        Factura factura = new Factura();

        factura.setPedido(pedido);
        factura.setFechaFactura(fechaActual);
        factura.setTotalFactura(totalVenta);

        factura = facturaRepository.save(factura);

        // 13. Registrar pago en efectivo
        Pago pago = new Pago();

        pago.setFactura(factura);
        pago.setMonto(totalVenta);
        pago.setFechaPago(fechaActual);
        pago.setMedioPago("Efectivo");

        pago = pagoRepository.save(pago);

        // 14. Construir respuesta de la venta
        VentaResponse response = new VentaResponse();

        response.setIdPedido(pedido.getIdPedido());
        response.setIdCliente(cliente.getIdCliente());
        response.setFechaPedido(pedido.getFechaPedido());
        response.setEstadoPedido(pedido.getEstadoPedido());
        response.setTotalPedido(pedido.getTotalPedido());

        response.setIdFactura(factura.getIdFactura());
        response.setIdPago(pago.getIdPago());
        response.setMedioPago(pago.getMedioPago());

        response.setDetalles(detallesResponse);

        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public VentaResponse consultarVenta(Long idPedido) {

        Pedido pedido = pedidoRepository.findById(idPedido)
                .orElseThrow(() ->
                        new RuntimeException(
                                "No existe la venta con ID: " + idPedido
                        )
                );

        Factura factura = facturaRepository
                .findByPedido_IdPedido(idPedido)
                .orElseThrow(() ->
                        new RuntimeException(
                                "La venta no tiene factura registrada"
                        )
                );

        Pago pago = pagoRepository
                .findByFactura_IdFactura(
                        factura.getIdFactura()
                )
                .orElseThrow(() ->
                        new RuntimeException(
                                "La factura no tiene un pago registrado"
                        )
                );

        List<DetallePedido> detallesPedido =
                detallePedidoRepository.findByPedido_IdPedido(
                        idPedido
                );

        List<DetalleVentaResponse> detallesResponse =
                new ArrayList<>();

        for (DetallePedido detalle : detallesPedido) {

            DetalleVentaResponse detalleResponse =
                    new DetalleVentaResponse();

            detalleResponse.setIdProducto(
                    detalle.getProducto().getIdProducto()
            );

            detalleResponse.setNombreProducto(
                    detalle.getProducto().getNombreProducto()
            );

            detalleResponse.setCantidad(
                    detalle.getCantidad()
            );

            detalleResponse.setPrecioUnitario(
                    detalle.getPrecioUnitario()
            );

            detalleResponse.setSubtotal(
                    detalle.getSubtotal()
            );

            detallesResponse.add(detalleResponse);
        }

        VentaResponse response = new VentaResponse();

        response.setIdPedido(pedido.getIdPedido());
        response.setIdCliente(
                pedido.getCliente().getIdCliente()
        );

        response.setFechaPedido(pedido.getFechaPedido());
        response.setEstadoPedido(pedido.getEstadoPedido());
        response.setTotalPedido(pedido.getTotalPedido());

        response.setIdFactura(factura.getIdFactura());
        response.setIdPago(pago.getIdPago());
        response.setMedioPago(pago.getMedioPago());

        response.setDetalles(detallesResponse);

        return response;
    }
}
