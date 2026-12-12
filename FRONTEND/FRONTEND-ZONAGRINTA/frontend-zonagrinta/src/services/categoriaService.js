
import api from './api';

const obtenerCategorias = async () => {
    const response = await api.get('/categorias');
    return response.data;
};

const categoriaService = {
    obtenerCategorias
};

export default categoriaService;
