
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import usuarioService from '../services/usuarioService';
import api from '../services/api';

function Usuarios() {

    const [usuarios, setUsuarios] = useState([]);
    const [roles, setRoles] = useState([]);
    const [cargando, setCargando] = useState(true);

    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [modoEdicion, setModoEdicion] = useState(false);
    const [idUsuario, setIdUsuario] = useState(null);

    const formularioInicial = {
        nombreUsuario: '',
        correo: '',
        password: '',
        idRol: '',
        activo: true
    };

    const [formulario, setFormulario] = useState(formularioInicial);

    // Cargar usuarios y roles
    const cargarDatos = async () => {
        try {
            setCargando(true);

            const [listaUsuarios, respuestaRoles] = await Promise.all([
                usuarioService.obtenerUsuarios(),
                api.get('/roles')
            ]);

            setUsuarios(listaUsuarios);
            setRoles(respuestaRoles.data);

        } catch (error) {
            console.error('Error al cargar usuarios:', error);

            Swal.fire(
                'Error',
                'No fue posible cargar los usuarios y roles.',
                'error'
            );
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        cargarDatos();
    }, []);

    // Actualizar campos del formulario
    const manejarCambio = (e) => {
        const { name, value } = e.target;

        setFormulario({
            ...formulario,
            [name]: value
        });
    };

    // Abrir formulario para crear
    const abrirFormularioCrear = () => {
        setFormulario(formularioInicial);
        setIdUsuario(null);
        setModoEdicion(false);
        setMostrarFormulario(true);
    };

    // Abrir formulario para editar
    const abrirFormularioEditar = (usuario) => {
        setIdUsuario(usuario.idUsuario);

        setFormulario({
            nombreUsuario: usuario.nombreUsuario,
            correo: usuario.correo,
            password: '',
            idRol: String(usuario.idRol),
            activo: usuario.activo
        });

        setModoEdicion(true);
        setMostrarFormulario(true);
    };

    // Cerrar formulario
    const cerrarFormulario = () => {
        setMostrarFormulario(false);
        setFormulario(formularioInicial);
        setIdUsuario(null);
    };

    // Crear o actualizar usuario
    const guardarUsuario = async (e) => {
        e.preventDefault();

        const datosUsuario = {
            nombreUsuario: formulario.nombreUsuario.trim(),
            correo: formulario.correo.trim(),
            idRol: Number(formulario.idRol),
            activo: formulario.activo
        };

        if (!modoEdicion || formulario.password.trim()) {
            datosUsuario.password = formulario.password;
        }

        try {
            if (modoEdicion) {
                await usuarioService.actualizarUsuario(
                    idUsuario,
                    datosUsuario
                );

                Swal.fire(
                    'Usuario actualizado',
                    'Los datos del usuario se actualizaron correctamente.',
                    'success'
                );

            } else {
                await usuarioService.crearUsuario(datosUsuario);

                Swal.fire(
                    'Usuario registrado',
                    'El usuario se creó correctamente.',
                    'success'
                );
            }

            cerrarFormulario();
            await cargarDatos();

        } catch (error) {
            console.error('Error al guardar usuario:', error);

            const mensaje = error.response?.data?.message
                || 'No fue posible guardar el usuario. Verifica los datos e inténtalo nuevamente.';

            Swal.fire('Error', mensaje, 'error');
        }
    };

    // Activar o desactivar usuario
    const cambiarEstado = async (usuario) => {

        const nuevoEstado = !usuario.activo;

        const confirmacion = await Swal.fire({
            title: nuevoEstado
                ? '¿Activar usuario?'
                : '¿Desactivar usuario?',
            text: `¿Deseas ${nuevoEstado ? 'activar' : 'desactivar'} a ${usuario.nombreUsuario}?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: nuevoEstado ? '#198754' : '#dc3545',
            cancelButtonColor: '#6c757d',
            confirmButtonText: 'Sí, continuar',
            cancelButtonText: 'Cancelar'
        });

        if (!confirmacion.isConfirmed) return;

        try {
            await usuarioService.actualizarUsuario(usuario.idUsuario, {
                nombreUsuario: usuario.nombreUsuario,
                correo: usuario.correo,
                idRol: usuario.idRol,
                activo: nuevoEstado
            });

            await cargarDatos();

            Swal.fire(
                'Estado actualizado',
                `El usuario ahora está ${nuevoEstado ? 'activo' : 'inactivo'}.`,
                'success'
            );

        } catch (error) {
            console.error('Error al cambiar estado:', error);

            Swal.fire(
                'Error',
                'No fue posible actualizar el estado del usuario.',
                'error'
            );
        }
    };

    return (
        <>
            <div className="zg-page-header">
                <div>
                    <h1>Usuarios</h1>
                    <p>Administración de usuarios del sistema</p>
                </div>

                <span className="zg-breadcrumb">
                    Inicio / Usuarios
                </span>
            </div>

            <div className="card">
                <div className="card-header d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">Usuarios registrados</h5>

                    <button
                        className="btn btn-primary"
                        onClick={abrirFormularioCrear}
                    >
                        <i className="bi bi-plus-circle me-2"></i>
                        Nuevo usuario
                    </button>
                </div>

                <div className="card-body">

                    {cargando ? (
                        <div className="text-center py-4">
                            <div className="spinner-border text-primary"></div>
                            <p className="mt-2">Cargando usuarios...</p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Nombre de usuario</th>
                                        <th>Correo electrónico</th>
                                        <th>Rol</th>
                                        <th>Estado</th>
                                        <th className="text-center">Acciones</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {usuarios.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" className="text-center py-4">
                                                No hay usuarios registrados.
                                            </td>
                                        </tr>
                                    ) : (
                                        usuarios.map((usuario) => (
                                            <tr key={usuario.idUsuario}>
                                                <td>{usuario.idUsuario}</td>

                                                <td>{usuario.nombreUsuario}</td>

                                                <td>{usuario.correo}</td>

                                                <td>
                                                    <span className="badge bg-primary">
                                                        {usuario.nombreRol}
                                                    </span>
                                                </td>

                                                <td>
                                                    <span className={`badge ${usuario.activo ? 'bg-success' : 'bg-danger'}`}>
                                                        {usuario.activo ? 'Activo' : 'Inactivo'}
                                                    </span>
                                                </td>

                                                <td className="text-center">
                                                    <button
                                                        className="btn btn-sm btn-outline-primary me-2"
                                                        onClick={() => abrirFormularioEditar(usuario)}
                                                        title="Editar usuario"
                                                    >
                                                        <i className="bi bi-pencil-square"></i>
                                                    </button>

                                                    <button
                                                        className={`btn btn-sm ${usuario.activo ? 'btn-outline-danger' : 'btn-outline-success'}`}
                                                        onClick={() => cambiarEstado(usuario)}
                                                        title={usuario.activo ? 'Desactivar usuario' : 'Activar usuario'}
                                                    >
                                                        <i className={`bi ${usuario.activo ? 'bi-person-x' : 'bi-person-check'}`}></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Formulario de creación y edición */}
            {mostrarFormulario && (
                <div
                    className="modal d-block"
                    tabIndex="-1"
                    style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
                >
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content">

                            <div className="modal-header">
                                <h5 className="modal-title">
                                    {modoEdicion ? 'Editar usuario' : 'Nuevo usuario'}
                                </h5>

                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={cerrarFormulario}
                                ></button>
                            </div>

                            <form onSubmit={guardarUsuario}>
                                <div className="modal-body">

                                    <div className="mb-3">
                                        <label className="form-label">
                                            Nombre de usuario
                                        </label>

                                        <input
                                            type="text"
                                            className="form-control"
                                            name="nombreUsuario"
                                            value={formulario.nombreUsuario}
                                            onChange={manejarCambio}
                                            maxLength="50"
                                            required
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">
                                            Correo electrónico
                                        </label>

                                        <input
                                            type="email"
                                            className="form-control"
                                            name="correo"
                                            value={formulario.correo}
                                            onChange={manejarCambio}
                                            maxLength="100"
                                            required
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">
                                            Contraseña
                                            {modoEdicion && (
                                                <small className="text-muted ms-2">
                                                    (Opcional)
                                                </small>
                                            )}
                                        </label>

                                        <input
                                            type="password"
                                            className="form-control"
                                            name="password"
                                            value={formulario.password}
                                            onChange={manejarCambio}
                                            minLength="8"
                                            required={!modoEdicion}
                                            placeholder={
                                                modoEdicion
                                                    ? 'Dejar vacío para conservar la actual'
                                                    : 'Mínimo 8 caracteres'
                                            }
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">
                                            Rol
                                        </label>

                                        <select
                                            className="form-select"
                                            name="idRol"
                                            value={formulario.idRol}
                                            onChange={manejarCambio}
                                            required
                                        >
                                            <option value="">
                                                Selecciona un rol
                                            </option>

                                            {roles.map((rol) => (
                                                <option
                                                    key={rol.idRol}
                                                    value={rol.idRol}
                                                >
                                                    {rol.nombreRol}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {modoEdicion && (
                                        <div className="form-check form-switch">
                                            <input
                                                className="form-check-input"
                                                type="checkbox"
                                                id="activo"
                                                checked={formulario.activo}
                                                onChange={(e) =>
                                                    setFormulario({
                                                        ...formulario,
                                                        activo: e.target.checked
                                                    })
                                                }
                                            />

                                            <label
                                                className="form-check-label"
                                                htmlFor="activo"
                                            >
                                                Usuario activo
                                            </label>
                                        </div>
                                    )}

                                </div>

                                <div className="modal-footer">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={cerrarFormulario}
                                    >
                                        Cancelar
                                    </button>

                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                    >
                                        <i className="bi bi-save me-2"></i>
                                        {modoEdicion ? 'Guardar cambios' : 'Registrar usuario'}
                                    </button>
                                </div>
                            </form>

                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default Usuarios;
