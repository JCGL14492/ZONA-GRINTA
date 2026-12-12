
import api from './api';

const obtenerDepartamentos = async () => {
    const response = await api.get('/departamentos');
    return response.data;
};

const departamentoService = {
    obtenerDepartamentos
};

export default departamentoService;
