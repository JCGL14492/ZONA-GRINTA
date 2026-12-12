
import api from './api';

const obtenerResumen = async () => {
    const response = await api.get('/dashboard/resumen');
    return response.data;
};

const dashboardService = {
    obtenerResumen
};

export default dashboardService;
