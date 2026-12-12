
import api from './api';

const registrarVenta = async (venta) => {
    const response = await api.post('/pedidos/venta', venta);
    return response.data;
};

const obtenerVenta = async (id) => {
    const response = await api.get(`/pedidos/${id}`);
    return response.data;
};

const ventaService = {
    registrarVenta,
    obtenerVenta
};

export default ventaService;
