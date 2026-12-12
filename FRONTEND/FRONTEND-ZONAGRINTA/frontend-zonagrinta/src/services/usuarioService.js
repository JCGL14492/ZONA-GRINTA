
import api from './api';

// Obtener todos los usuarios
const obtenerUsuarios = async () => {
    const response = await api.get('/usuarios');
    return response.data;
};

// Obtener un usuario por su ID
const obtenerUsuario = async (id) => {
    const response = await api.get(`/usuarios/${id}`);
    return response.data;
};

// Crear un usuario
const crearUsuario = async (usuario) => {
    const response = await api.post('/usuarios', usuario);
    return response.data;
};

// Actualizar un usuario
const actualizarUsuario = async (id, usuario) => {
    const response = await api.put(`/usuarios/${id}`, usuario);
    return response.data;
};

// Eliminar un usuario
const eliminarUsuario = async (id) => {
    const response = await api.delete(`/usuarios/${id}`);
    return response.data;
};

const usuarioService = {
    obtenerUsuarios,
    obtenerUsuario,
    crearUsuario,
    actualizarUsuario,
    eliminarUsuario
};

export default usuarioService;
