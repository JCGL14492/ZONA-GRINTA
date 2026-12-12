
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import clienteService from '../services/clienteService';
import productoService from '../services/productoService';
import ciudadService from '../services/ciudadService';
import departamentoService from '../services/departamentoService';
import ventaService from '../services/ventaService';

const Ventas = () => {

    const [clientes, setClientes] = useState([]);
    const [productos, setProductos] = useState([]);
    const [ciudades, setCiudades] = useState([]);
    const [departamentos, setDepartamentos] = useState([]);

    const [busquedaCliente, setBusquedaCliente] = useState('');
    const [clienteSeleccionado, setClienteSeleccionado] = useState(null);

    const [carrito, setCarrito] = useState([]);

    const [cargando, setCargando] = useState(true);
    const [registrando, setRegistrando] = useState(false);

    const [mostrarFormularioCliente, setMostrarFormularioCliente] = useState(false);
    const [guardandoCliente, setGuardandoCliente] = useState(false);

    const [formularioCliente, setFormularioCliente] = useState({
        nombreCliente: '',
        apellido: '',
        documento: '',
        telefono: '',
        correo: '',
        direccion: '',
        idDepartamento: '',
        idCiudad: ''
    });

    useEffect(() => {
        cargarDatos();
    }, []);

    const cargarDatos = async () => {
        try {
            setCargando(true);

            const [
                respuestaClientes,
                respuestaProductos,
                respuestaCiudades,
                respuestaDepartamentos
            ] = await Promise.all([
                clienteService.obtenerClientes(),
                productoService.obtenerProductos(),
                ciudadService.obtenerCiudades(),
                departamentoService.obtenerDepartamentos()
            ]);

            setClientes(respuestaClientes);
            setProductos(respuestaProductos);
            setCiudades(respuestaCiudades);
            setDepartamentos(respuestaDepartamentos);

        } catch (error) {
            console.error(error);

            Swal.fire(
                'Error',
                'No fue posible cargar la información necesaria para registrar ventas.',
                'error'
            );
        } finally {
            setCargando(false);
        }
    };

    const clientesFiltrados = clientes.filter(cliente => {
        const busqueda = busquedaCliente.toLowerCase();

        return (
            cliente.nombreCliente?.toLowerCase().includes(busqueda) ||
            cliente.apellido?.toLowerCase().includes(busqueda) ||
            cliente.documento?.toLowerCase().includes(busqueda)
        );
    });

    const seleccionarCliente = (cliente) => {
        setClienteSeleccionado(cliente);
        setBusquedaCliente(
            `${cliente.nombreCliente} ${cliente.apellido} - ${cliente.documento}`
        );
        setMostrarFormularioCliente(false);
    };

    const cambiarCampoCliente = (e) => {
        const { name, value } = e.target;

        setFormularioCliente(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const cambiarDepartamento = (e) => {
        const idDepartamento = e.target.value;

        setFormularioCliente(prev => ({
            ...prev,
            idDepartamento,
            idCiudad: ''
        }));
    };

    // Filtrar ciudades según el departamento seleccionado.
    const ciudadesFiltradas = ciudades.filter(ciudad =>
        String(ciudad.departamento?.idDepartamento) ===
        String(formularioCliente.idDepartamento)
    );

    const crearClienteDesdeVenta = async (e) => {
        e.preventDefault();

        try {
            setGuardandoCliente(true);

            const nuevoCliente = {
                nombreCliente: formularioCliente.nombreCliente.trim(),
                apellido: formularioCliente.apellido.trim(),
                documento: formularioCliente.documento.trim(),
                telefono: formularioCliente.telefono.trim(),
                correo: formularioCliente.correo.trim(),
                direccion: formularioCliente.direccion.trim(),
                ciudad: {
                    idCiudad: Number(formularioCliente.idCiudad)
                }
            };

            const clienteCreado = await clienteService.crearCliente(nuevoCliente);

            setClientes(clientesActuales => [
                ...clientesActuales,
                clienteCreado
            ]);

            seleccionarCliente(clienteCreado);

            setFormularioCliente({
                nombreCliente: '',
                apellido: '',
                documento: '',
                telefono: '',
                correo: '',
                direccion: '',
                idDepartamento: '',
                idCiudad: ''
            });

            setMostrarFormularioCliente(false);

            Swal.fire(
                'Cliente registrado',
                'El cliente se registró correctamente y quedó seleccionado para la venta.',
                'success'
            );

        } catch (error) {
            console.error(error);

            const mensaje =
                error.response?.data?.message ||
                error.response?.data?.error ||
                'No fue posible registrar el cliente. Verifica los datos e inténtalo nuevamente.';

            Swal.fire(
                'Error al registrar cliente',
                mensaje,
                'error'
            );

        } finally {
            setGuardandoCliente(false);
        }
    };

    const productosDisponibles = productos.filter(producto =>
        producto.estadoProducto === 'Disponible' &&
        producto.stock > 0
    );

    const agregarProducto = async (producto) => {
        const productoEnCarrito = carrito.find(
            item => item.idProducto === producto.idProducto
        );

        if (productoEnCarrito) {
            if (productoEnCarrito.cantidad >= producto.stock) {
                Swal.fire(
                    'Stock insuficiente',
                    'No puedes agregar más unidades de las disponibles.',
                    'warning'
                );
                return;
            }

            setCarrito(carritoActual =>
                carritoActual.map(item =>
                    item.idProducto === producto.idProducto
                        ? { ...item, cantidad: item.cantidad + 1 }
                        : item
                )
            );

        } else {
            setCarrito(carritoActual => [
                ...carritoActual,
                {
                    idProducto: producto.idProducto,
                    nombreProducto: producto.nombreProducto,
                    precioProducto: producto.precioProducto,
                    stock: producto.stock,
                    cantidad: 1
                }
            ]);
        }
    };

    const cambiarCantidad = (idProducto, cantidad) => {
        const nuevaCantidad = Number(cantidad);

        if (nuevaCantidad < 1 || !Number.isInteger(nuevaCantidad)) {
            return;
        }

        setCarrito(carritoActual =>
            carritoActual.map(item => {
                if (item.idProducto === idProducto) {
                    if (nuevaCantidad > item.stock) {
                        Swal.fire(
                            'Stock insuficiente',
                            `Solo hay ${item.stock} unidades disponibles de este producto.`,
                            'warning'
                        );

                        return {
                            ...item,
                            cantidad: item.stock
                        };
                    }

                    return {
                        ...item,
                        cantidad: nuevaCantidad
                    };
                }

                return item;
            })
        );
    };

    const eliminarDelCarrito = (idProducto) => {
        setCarrito(carritoActual =>
            carritoActual.filter(item =>
                item.idProducto !== idProducto
            )
        );
    };

    const totalVenta = carrito.reduce(
        (total, item) =>
            total + item.precioProducto * item.cantidad,
        0
    );

    const formatoPrecio = (precio) => {
        return Number(precio).toLocaleString('es-CO', {
            style: 'currency',
            currency: 'COP',
            maximumFractionDigits: 0
        });
    };

    const registrarVenta = async () => {
        if (!clienteSeleccionado) {
            Swal.fire(
                'Cliente requerido',
                'Debes seleccionar un cliente para registrar la venta.',
                'warning'
            );
            return;
        }

        if (carrito.length === 0) {
            Swal.fire(
                'Carrito vacío',
                'Debes agregar al menos un producto a la venta.',
                'warning'
            );
            return;
        }

        const confirmacion = await Swal.fire({
            title: '¿Registrar venta?',
            text: `El total de la venta es ${formatoPrecio(totalVenta)}.`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Registrar venta',
            cancelButtonText: 'Cancelar'
        });

        if (!confirmacion.isConfirmed) {
            return;
        }

        try {
            setRegistrando(true);

            const venta = {
                idCliente: clienteSeleccionado.idCliente,
                detalles: carrito.map(item => ({
                    idProducto: item.idProducto,
                    cantidad: item.cantidad
                }))
            };

            const respuesta = await ventaService.registrarVenta(venta);

            setCarrito([]);
            setClienteSeleccionado(null);
            setBusquedaCliente('');

            Swal.fire({
                title: 'Venta registrada',
                html: `
                    <p>La venta se registró correctamente.</p>
                    <p><strong>Número de pedido:</strong> ${respuesta.idPedido}</p>
                    <p><strong>Total:</strong> ${formatoPrecio(respuesta.totalPedido)}</p>
                    <p><strong>Medio de pago:</strong> ${respuesta.medioPago}</p>
                `,
                icon: 'success'
            });

            // Actualizar el catálogo para reflejar el stock actualizado.
            const productosActualizados =
                await productoService.obtenerProductos();

            setProductos(productosActualizados);

        } catch (error) {
            console.error(error);

            const mensaje =
                error.response?.data?.message ||
                error.response?.data?.error ||
                'No fue posible registrar la venta. Verifica el stock y los datos.';

            Swal.fire(
                'Error al registrar venta',
                mensaje,
                'error'
            );

        } finally {
            setRegistrando(false);
        }
    };

    if (cargando) {
        return (
            <div className="text-center p-4">
                <i className="fas fa-spinner fa-spin fa-2x"></i>
                <p className="mt-2">Cargando información...</p>
            </div>
        );
    }

    return (
        <div className="container-fluid">

            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1 className="h3">
                    <i className="fas fa-cash-register mr-2"></i>
                    Registro de ventas
                </h1>
            </div>

            {/* Selección o registro de cliente */}
            <div className="card card-primary">
                <div className="card-header">
                    <h3 className="card-title">
                        <i className="fas fa-user mr-2"></i>
                        Cliente
                    </h3>
                </div>

                <div className="card-body">

                    {!mostrarFormularioCliente && (
                        <>
                            <div className="form-group">
                                <label>Buscar cliente</label>

                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Nombre, apellido o documento"
                                    value={busquedaCliente}
                                    onChange={e => {
                                        setBusquedaCliente(e.target.value);
                                        setClienteSeleccionado(null);
                                    }}
                                />
                            </div>

                            {!clienteSeleccionado && busquedaCliente.trim() !== '' && (
                                <div className="list-group mb-3">
                                    {clientesFiltrados.map(cliente => (
                                        <button
                                            type="button"
                                            key={cliente.idCliente}
                                            className="list-group-item list-group-item-action"
                                            onClick={() => seleccionarCliente(cliente)}
                                        >
                                            <strong>
                                                {cliente.nombreCliente} {cliente.apellido}
                                            </strong>
                                            <br />
                                            <small>
                                                Documento: {cliente.documento}
                                            </small>
                                        </button>
                                    ))}

                                    {clientesFiltrados.length === 0 && (
                                        <div className="list-group-item">
                                            No se encontraron clientes.
                                        </div>
                                    )}
                                </div>
                            )}

                            {clienteSeleccionado && (
                                <div className="alert alert-success">
                                    <strong>Cliente seleccionado:</strong>
                                    <br />
                                    {clienteSeleccionado.nombreCliente}{' '}
                                    {clienteSeleccionado.apellido}
                                    <br />
                                    Documento: {clienteSeleccionado.documento}

                                    <button
                                        type="button"
                                        className="btn btn-sm btn-outline-danger ml-3"
                                        onClick={() => {
                                            setClienteSeleccionado(null);
                                            setBusquedaCliente('');
                                        }}
                                    >
                                        Cambiar cliente
                                    </button>
                                </div>
                            )}

                            {!clienteSeleccionado && (
                                <button
                                    type="button"
                                    className="btn btn-success"
                                    onClick={() => {
                                        setMostrarFormularioCliente(true);
                                        setBusquedaCliente('');
                                    }}
                                >
                                    <i className="fas fa-user-plus mr-1"></i>
                                    Registrar nuevo cliente
                                </button>
                            )}
                        </>
                    )}

                    {/* Formulario de nuevo cliente */}
                    {mostrarFormularioCliente && (
                        <form onSubmit={crearClienteDesdeVenta}>

                            <h5 className="mb-3">
                                <i className="fas fa-user-plus mr-2"></i>
                                Nuevo cliente
                            </h5>

                            <div className="row">

                                <div className="col-md-6">
                                    <div className="form-group">
                                        <label>Nombre</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="nombreCliente"
                                            value={formularioCliente.nombreCliente}
                                            onChange={cambiarCampoCliente}
                                            maxLength="50"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="col-md-6">
                                    <div className="form-group">
                                        <label>Apellido</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="apellido"
                                            value={formularioCliente.apellido}
                                            onChange={cambiarCampoCliente}
                                            maxLength="50"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="col-md-6">
                                    <div className="form-group">
                                        <label>Documento</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="documento"
                                            value={formularioCliente.documento}
                                            onChange={cambiarCampoCliente}
                                            maxLength="20"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="col-md-6">
                                    <div className="form-group">
                                        <label>Teléfono</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="telefono"
                                            value={formularioCliente.telefono}
                                            onChange={cambiarCampoCliente}
                                            maxLength="10"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="col-md-6">
                                    <div className="form-group">
                                        <label>Correo electrónico</label>
                                        <input
                                            type="email"
                                            className="form-control"
                                            name="correo"
                                            value={formularioCliente.correo}
                                            onChange={cambiarCampoCliente}
                                            maxLength="100"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="col-md-6">
                                    <div className="form-group">
                                        <label>Dirección</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="direccion"
                                            value={formularioCliente.direccion}
                                            onChange={cambiarCampoCliente}
                                            maxLength="150"
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Departamento */}
                                <div className="col-md-6">
                                    <div className="form-group">
                                        <label>Departamento</label>

                                        <select
                                            className="form-control"
                                            name="idDepartamento"
                                            value={formularioCliente.idDepartamento}
                                            onChange={cambiarDepartamento}
                                            required
                                        >
                                            <option value="">
                                                Seleccione un departamento
                                            </option>

                                            {departamentos.map(departamento => (
                                                <option
                                                    key={departamento.idDepartamento}
                                                    value={departamento.idDepartamento}
                                                >
                                                    {departamento.nombreDepartamento}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {/* Ciudad filtrada por departamento */}
                                <div className="col-md-6">
                                    <div className="form-group">
                                        <label>Ciudad</label>

                                        <select
                                            className="form-control"
                                            name="idCiudad"
                                            value={formularioCliente.idCiudad}
                                            onChange={cambiarCampoCliente}
                                            disabled={!formularioCliente.idDepartamento}
                                            required
                                        >
                                            <option value="">
                                                Seleccione una ciudad
                                            </option>

                                            {ciudadesFiltradas.map(ciudad => (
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

                            <button
                                type="submit"
                                className="btn btn-primary mr-2"
                                disabled={guardandoCliente}
                            >
                                {guardandoCliente ? (
                                    <>
                                        <i className="fas fa-spinner fa-spin mr-1"></i>
                                        Guardando...
                                    </>
                                ) : (
                                    <>
                                        <i className="fas fa-save mr-1"></i>
                                        Guardar cliente
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => setMostrarFormularioCliente(false)}
                                disabled={guardandoCliente}
                            >
                                Cancelar
                            </button>

                        </form>
                    )}

                </div>
            </div>

            {/* Catálogo de productos */}
            <div className="card card-info">
                <div className="card-header">
                    <h3 className="card-title">
                        <i className="fas fa-boxes mr-2"></i>
                        Productos disponibles
                    </h3>
                </div>

                <div className="card-body">

                    <div className="table-responsive">
                        <table className="table table-bordered table-striped">
                            <thead>
                                <tr>
                                    <th>Producto</th>
                                    <th>Precio</th>
                                    <th>Stock</th>
                                    <th>Acción</th>
                                </tr>
                            </thead>

                            <tbody>
                                {productosDisponibles.map(producto => (
                                    <tr key={producto.idProducto}>
                                        <td>{producto.nombreProducto}</td>
                                        <td>{formatoPrecio(producto.precioProducto)}</td>
                                        <td>{producto.stock}</td>
                                        <td>
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-primary"
                                                onClick={() => agregarProducto(producto)}
                                            >
                                                <i className="fas fa-cart-plus mr-1"></i>
                                                Agregar
                                            </button>
                                        </td>
                                    </tr>
                                ))}

                                {productosDisponibles.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="text-center">
                                            No hay productos disponibles.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                </div>
            </div>

            {/* Carrito */}
            <div className="card card-success">
                <div className="card-header">
                    <h3 className="card-title">
                        <i className="fas fa-shopping-cart mr-2"></i>
                        Carrito de venta
                    </h3>
                </div>

                <div className="card-body">

                    <div className="table-responsive">
                        <table className="table table-bordered table-striped">
                            <thead>
                                <tr>
                                    <th>Producto</th>
                                    <th>Precio unitario</th>
                                    <th>Cantidad</th>
                                    <th>Subtotal</th>
                                    <th>Acción</th>
                                </tr>
                            </thead>

                            <tbody>
                                {carrito.map(item => (
                                    <tr key={item.idProducto}>
                                        <td>{item.nombreProducto}</td>
                                        <td>{formatoPrecio(item.precioProducto)}</td>

                                        <td>
                                            <input
                                                type="number"
                                                className="form-control"
                                                min="1"
                                                max={item.stock}
                                                value={item.cantidad}
                                                onChange={e =>
                                                    cambiarCantidad(
                                                        item.idProducto,
                                                        e.target.value
                                                    )
                                                }
                                                style={{ width: '100px' }}
                                            />
                                        </td>

                                        <td>
                                            {formatoPrecio(
                                                item.precioProducto * item.cantidad
                                            )}
                                        </td>

                                        <td>
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-danger"
                                                onClick={() =>
                                                    eliminarDelCarrito(item.idProducto)
                                                }
                                            >
                                                <i className="fas fa-trash"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))}

                                {carrito.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="text-center">
                                            No hay productos en el carrito.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="text-right mt-3">
                        <h3>
                            Total: {formatoPrecio(totalVenta)}
                        </h3>
                    </div>

                    <div className="form-group mt-3">
                        <label>Medio de pago</label>
                        <input
                            type="text"
                            className="form-control"
                            value="Efectivo"
                            disabled
                        />
                    </div>

                    <button
                        type="button"
                        className="btn btn-success btn-lg"
                        onClick={registrarVenta}
                        disabled={
                            !clienteSeleccionado ||
                            carrito.length === 0 ||
                            registrando ||
                            guardandoCliente
                        }
                    >
                        {registrando ? (
                            <>
                                <i className="fas fa-spinner fa-spin mr-2"></i>
                                Registrando venta...
                            </>
                        ) : (
                            <>
                                <i className="fas fa-check mr-2"></i>
                                Registrar venta
                            </>
                        )}
                    </button>

                </div>
            </div>

        </div>
    );
};

export default Ventas;
