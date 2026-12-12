
import api from './api';

const obtenerCiudades = async () => {
    const response = await api.get('/ciudades');
    return response.data;
};

const ciudadService = {
    obtenerCiudades
};

export default ciudadService;
