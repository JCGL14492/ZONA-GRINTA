
import api from './api';

const obtenerClientes = async () => {
    const response = await api.get('/clientes');
    return response.data;
};

const obtenerCliente = async (id) => {
    const response = await api.get(`/clientes/${id}`);
    return response.data;
};

const crearCliente = async (cliente) => {
    const response = await api.post('/clientes', cliente);
    return response.data;
};

const actualizarCliente = async (id, cliente) => {
    const response = await api.put(`/clientes/${id}`, cliente);
    return response.data;
};

const eliminarCliente = async (id) => {
    const response = await api.delete(`/clientes/${id}`);
    return response.data;
};

const clienteService = {
    obtenerClientes,
    obtenerCliente,
    crearCliente,
    actualizarCliente,
    eliminarCliente
};

export default clienteService;
