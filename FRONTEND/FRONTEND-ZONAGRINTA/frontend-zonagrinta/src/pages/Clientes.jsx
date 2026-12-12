
import { useEffect, useState } from 'react';

import clienteService from '../services/clienteService';
import ciudadService from '../services/ciudadService';
import departamentoService from '../services/departamentoService';

import Swal from 'sweetalert2';

function Clientes() {

    const formularioInicial = {
        nombreCliente: '',
        apellido: '',
        documento: '',
        telefono: '',
        correo: '',
        direccion: '',
        idDepartamento: '',
        idCiudad: ''
    };

    const [clientes, setClientes] = useState([]);
    const [ciudades, setCiudades] = useState([]);
    const [departamentos, setDepartamentos] = useState([]);
    const [formulario, setFormulario] = useState(formularioInicial);

    const [busqueda, setBusqueda] = useState('');

    const [editando, setEditando] = useState(false);
    const [idClienteEditar, setIdClienteEditar] = useState(null);

    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        try {
            setCargando(true);

            const [listaClientes, listaCiudades, listaDepartamentos] =
                await Promise.all([
                    clienteService.obtenerClientes(),
                    ciudadService.obtenerCiudades(),
                    departamentoService.obtenerDepartamentos()
                ]);

            setClientes(listaClientes);
            setCiudades(listaCiudades);
            setDepartamentos(listaDepartamentos);

        } catch (error) {
            console.error(error);

            Swal.fire({
                title: 'Error',
                text: 'No fue posible cargar los clientes, ciudades y departamentos.',
                icon: 'error',
                confirmButtonColor: '#F97316'
            });

        } finally {
            setCargando(false);
        }
    };

    const manejarCambio = (e) => {
        const { name, value } = e.target;

        setFormulario({
            ...formulario,
            [name]: value
        });
    };

    const manejarCambioDepartamento = (e) => {
        const idDepartamento = e.target.value;

        setFormulario({
            ...formulario,
            idDepartamento,
            idCiudad: ''
        });
    };

    const ciudadesFiltradas = ciudades.filter(
        (ciudad) =>
            ciudad.departamento?.idDepartamento?.toString() ===
            formulario.idDepartamento
    );

    const limpiarFormulario = () => {
        setFormulario(formularioInicial);
        setEditando(false);
        setIdClienteEditar(null);
    };

    const guardarCliente = async (e) => {
        e.preventDefault();

        if (!formulario.idCiudad) {
            Swal.fire({
                title: 'Campo obligatorio',
                text: 'Debes seleccionar una ciudad.',
                icon: 'warning',
                confirmButtonColor: '#F97316'
            });

            return;
        }

        const cliente = {
            nombreCliente: formulario.nombreCliente.trim(),
            apellido: formulario.apellido.trim(),
            documento: formulario.documento.trim(),
            telefono: formulario.telefono.trim(),
            correo: formulario.correo.trim(),
            direccion: formulario.direccion.trim(),
            ciudad: {
                idCiudad: Number(formulario.idCiudad)
            }
        };

        try {
            setGuardando(true);

            if (editando) {
                await clienteService.actualizarCliente(
                    idClienteEditar,
                    cliente
                );

                await Swal.fire({
                    title: '¡Cliente actualizado!',
                    text: 'Los datos del cliente se actualizaron correctamente.',
                    icon: 'success',
                    confirmButtonColor: '#F97316'
                });

            } else {
                await clienteService.crearCliente(cliente);

                await Swal.fire({
                    title: '¡Cliente registrado!',
                    text: 'El cliente se registró correctamente.',
                    icon: 'success',
                    confirmButtonColor: '#F97316'
                });
            }

            limpiarFormulario();
            await cargarDatos();

        } catch (error) {
            console.error(error);

            Swal.fire({
                title: 'Error',
                text: error.response?.data?.message ||
                    'No fue posible guardar la información del cliente.',
                icon: 'error',
                confirmButtonColor: '#F97316'
            });

        } finally {
            setGuardando(false);
        }
    };

    const editarCliente = (cliente) => {
        setFormulario({
            nombreCliente: cliente.nombreCliente || '',
            apellido: cliente.apellido || '',
            documento: cliente.documento || '',
            telefono: cliente.telefono || '',
            correo: cliente.correo || '',
            direccion: cliente.direccion || '',
            idDepartamento:
                cliente.ciudad?.departamento?.idDepartamento?.toString() || '',
            idCiudad: cliente.ciudad?.idCiudad?.toString() || ''
        });

        setIdClienteEditar(cliente.idCliente);
        setEditando(true);

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    const eliminarCliente = async (idCliente) => {

        const resultado = await Swal.fire({
            title: '¿Eliminar cliente?',
            text: 'Esta acción eliminará el cliente del sistema.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#F97316',
            cancelButtonColor: '#6c757d',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar',
            reverseButtons: true
        });

        if (!resultado.isConfirmed) return;

        try {
            await clienteService.eliminarCliente(idCliente);

            await Swal.fire({
                title: '¡Cliente eliminado!',
                text: 'El cliente se eliminó correctamente.',
                icon: 'success',
                confirmButtonColor: '#F97316'
            });

            await cargarDatos();

        } catch (error) {
            console.error(error);

            Swal.fire({
                title: 'Error',
                text: error.response?.data?.message ||
                    'No fue posible eliminar el cliente.',
                icon: 'error',
                confirmButtonColor: '#F97316'
            });
        }
    };

    const clientesFiltrados = clientes.filter((cliente) => {
        const termino = busqueda.toLowerCase();

        return (
            cliente.nombreCliente?.toLowerCase().includes(termino) ||
            cliente.apellido?.toLowerCase().includes(termino) ||
            cliente.documento?.toLowerCase().includes(termino)
        );
    });

    return (
        <div>

            {/* Encabezado */}

            <div className="zg-page-header">
                <div>
                    <h1>Clientes</h1>
                    <p>Administración de clientes de Zona Grinta</p>
                </div>
            </div>

            {/* Formulario */}

            <div className="card card-warning card-outline mb-4">

                <div className="card-header">
                    <h3 className="card-title">
                        <i className={`bi ${editando ? 'bi-pencil-square' : 'bi-person-plus'} me-2`}></i>
                        {editando ? 'Editar cliente' : 'Registrar nuevo cliente'}
                    </h3>
                </div>

                <form onSubmit={guardarCliente}>

                    <div className="card-body">

                        <div className="row">

                            <div className="col-md-6 mb-3">
                                <label className="form-label">Nombre</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    name="nombreCliente"
                                    value={formulario.nombreCliente}
                                    onChange={manejarCambio}
                                    maxLength="50"
                                    required
                                />
                            </div>

                            <div className="col-md-6 mb-3">
                                <label className="form-label">Apellido</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    name="apellido"
                                    value={formulario.apellido}
                                    onChange={manejarCambio}
                                    maxLength="50"
                                    required
                                />
                            </div>

                            <div className="col-md-6 mb-3">
                                <label className="form-label">Documento</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    name="documento"
                                    value={formulario.documento}
                                    onChange={manejarCambio}
                                    maxLength="20"
                                    required
                                />
                            </div>

                            <div className="col-md-6 mb-3">
                                <label className="form-label">Teléfono</label>
                                <input
                                    type="tel"
                                    className="form-control"
                                    name="telefono"
                                    value={formulario.telefono}
                                    onChange={manejarCambio}
                                    maxLength="10"
                                    required
                                />
                            </div>

                            <div className="col-md-6 mb-3">
                                <label className="form-label">Correo electrónico</label>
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

                            <div className="col-md-6 mb-3">
                                <label className="form-label">Dirección</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    name="direccion"
                                    value={formulario.direccion}
                                    onChange={manejarCambio}
                                    maxLength="150"
                                    required
                                />
                            </div>


                            <div className="col-md-6 mb-3">
                                <label className="form-label">Departamento</label>

                                <select
                                    className="form-select"
                                    name="idDepartamento"
                                    value={formulario.idDepartamento}
                                    onChange={manejarCambioDepartamento}
                                    required
                                >
                                    <option value="">Selecciona un departamento</option>

                                    {departamentos.map((departamento) => (
                                        <option
                                            key={departamento.idDepartamento}
                                            value={departamento.idDepartamento}
                                        >
                                            {departamento.nombreDepartamento}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-6 mb-3">
                                <label className="form-label">Ciudad</label>

                                <select
                                    className="form-select"
                                    name="idCiudad"
                                    value={formulario.idCiudad}
                                    onChange={manejarCambio}
                                    disabled={!formulario.idDepartamento}
                                    required
                                >
                                    <option value="">
                                        {formulario.idDepartamento
                                            ? 'Selecciona una ciudad'
                                            : 'Primero selecciona un departamento'}
                                    </option>

                                    {ciudadesFiltradas.map((ciudad) => (
                                        <option
                                            key={ciudad.idCiudad}
                                            value={ciudad.idCiudad}
                                        >
                                            {ciudad.nombreCiudad}
                                        </option>
                                    ))}
                                </select>
                            </div>


                        </div>

                    </div>

                    <div className="card-footer">

                        <button
                            type="submit"
                            className="btn btn-warning me-2"
                            disabled={guardando}
                        >
                            <i className={`bi ${editando ? 'bi-check-circle' : 'bi-person-plus'} me-2`}></i>
                            {guardando
                                ? 'Guardando...'
                                : editando
                                    ? 'Actualizar cliente'
                                    : 'Registrar cliente'}
                        </button>

                        {editando && (
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={limpiarFormulario}
                                disabled={guardando}
                            >
                                <i className="bi bi-x-circle me-2"></i>
                                Cancelar
                            </button>
                        )}

                    </div>

                </form>

            </div>

            {/* Listado */}

            <div className="card">

                <div className="card-header">
                    <h3 className="card-title">
                        <i className="bi bi-people me-2"></i>
                        Clientes registrados
                    </h3>

                    <div className="card-tools">
                        <div className="input-group input-group-sm" style={{ width: '250px' }}>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Buscar cliente..."
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
                            />

                            <button className="btn btn-default" type="button">
                                <i className="bi bi-search"></i>
                            </button>
                        </div>
                    </div>
                </div>

                <div className="card-body table-responsive p-0">

                    <table className="table table-hover text-nowrap mb-0">

                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Nombre completo</th>
                                <th>Documento</th>
                                <th>Teléfono</th>
                                <th>Correo</th>
                                <th>Ciudad</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>

                        <tbody>

                            {cargando ? (
                                <tr>
                                    <td colSpan="7" className="text-center py-4">
                                        Cargando clientes...
                                    </td>
                                </tr>
                            ) : clientesFiltrados.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="text-center py-4">
                                        No se encontraron clientes registrados.
                                    </td>
                                </tr>
                            ) : (
                                clientesFiltrados.map((cliente) => (
                                    <tr key={cliente.idCliente}>

                                        <td>{cliente.idCliente}</td>

                                        <td>
                                            {cliente.nombreCliente} {cliente.apellido}
                                        </td>

                                        <td>{cliente.documento}</td>

                                        <td>{cliente.telefono}</td>

                                        <td>{cliente.correo}</td>

                                        <td>{cliente.ciudad?.nombreCiudad || 'Sin ciudad'}</td>

                                        <td>

                                            <button
                                                className="btn btn-sm btn-outline-primary me-2"
                                                onClick={() => editarCliente(cliente)}
                                                title="Editar cliente"
                                            >
                                                <i className="bi bi-pencil-square"></i>
                                            </button>

                                            <button
                                                className="btn btn-sm btn-outline-danger"
                                                onClick={() => eliminarCliente(cliente.idCliente)}
                                                title="Eliminar cliente"
                                            >
                                                <i className="bi bi-trash"></i>
                                            </button>

                                        </td>

                                    </tr>
                                ))
                            )}

                        </tbody>

                    </table>

                </div>

                <div className="card-footer">
                    <small className="text-muted">
                        Total de clientes: {clientesFiltrados.length}
                    </small>
                </div>

            </div>

        </div>
    );
}

export default Clientes;
