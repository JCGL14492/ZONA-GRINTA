package com.zonagrinta.backend.dtos;

public class DashboardResponse {

    private long totalVentas;
    private long totalProductos;
    private long totalClientes;
    private long totalUsuarios;

    public DashboardResponse(long totalVentas, long totalProductos,
                             long totalClientes, long totalUsuarios) {
        this.totalVentas = totalVentas;
        this.totalProductos = totalProductos;
        this.totalClientes = totalClientes;
        this.totalUsuarios = totalUsuarios;
    }

    public long getTotalVentas() {
        return totalVentas;
    }

    public long getTotalProductos() {
        return totalProductos;
    }

    public long getTotalClientes() {
        return totalClientes;
    }

    public long getTotalUsuarios() {
        return totalUsuarios;
    }
}
