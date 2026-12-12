import { useEffect, useState } from 'react';

import Swal from 'sweetalert2';

import productoService from '../services/productoService';
import categoriaService from '../services/categoriaService';

function Productos({ usuario }) {

    // Permisos según el rol del usuario
    const rolUsuario = usuario?.nombreRol;

    const puedeGestionarProductos = [
        'Gerente',
        'Jefe de Bodega'
    ].includes(rolUsuario);

    const [productos, setProductos] = useState([]);
    const [categorias, setCategorias] = useState([]);

    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);

    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [editandoId, setEditandoId] = useState(null);

    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');
    const [guardando, setGuardando] = useState(false);

    const [formulario, setFormulario] = useState({
        nombreProducto: '',
        idCategoria: '',
        descripcionProducto: '',
        precioProducto: '',
        stock: ''
    });

    useEffect(() => {
        cargarProductos();
        cargarCategorias();
    }, []);

    const cargarProductos = async () => {
        try {
            setCargando(true);
            setError('');

            const data = await productoService.obtenerProductos();

            setProductos(data);
        } catch (err) {
            console.error(err);

            setError(
                'No fue posible cargar los productos. Verifica que el backend esté ejecutándose.'
            );
        } finally {
            setCargando(false);
        }
    };

    const cargarCategorias = async () => {
        try {
            const data = await categoriaService.obtenerCategorias();

            setCategorias(data);
        } catch (err) {
            console.error(err);

            setError(
                'No fue posible cargar las categorías. Verifica que el backend esté ejecutándose.'
            );
        }
    };

    const limpiarFormulario = () => {
        setFormulario({
            nombreProducto: '',
            idCategoria: '',
            descripcionProducto: '',
            precioProducto: '',
            stock: ''
        });

        setEditandoId(null);
    };

    const abrirFormularioNuevo = () => {
        if (!puedeGestionarProductos) return;

        limpiarFormulario();

        setMensaje('');
        setError('');
        setMostrarFormulario(true);
    };

    const editarProducto = (producto) => {
        if (!puedeGestionarProductos) return;

        setFormulario({
            nombreProducto: producto.nombreProducto,
            idCategoria: producto.categoria?.idCategoria ?? '',
            descripcionProducto: producto.descripcionProducto,
            precioProducto: producto.precioProducto,
            stock: producto.stock
        });

        setEditandoId(producto.idProducto);
        setMensaje('');
        setError('');
        setMostrarFormulario(true);
    };

    const cerrarFormulario = () => {
        limpiarFormulario();
        setMostrarFormulario(false);
        setError('');
    };

    const manejarCambio = (e) => {
        const { name, value } = e.target;

        setFormulario({
            ...formulario,
            [name]: value
        });
    };

    const guardarProducto = async (e) => {
        e.preventDefault();

        if (!puedeGestionarProductos) return;

        try {
            setGuardando(true);
            setError('');
            setMensaje('');

            const producto = {
                nombreProducto: formulario.nombreProducto.trim(),

                categoria: {
                    idCategoria: Number(formulario.idCategoria)
                },

                descripcionProducto: formulario.descripcionProducto.trim(),

                precioProducto: Number(formulario.precioProducto),

                stock: Number(formulario.stock),

                estadoProducto: Number(formulario.stock) === 0
                    ? 'Agotado'
                    : 'Disponible'
            };

            if (editandoId !== null) {
                await productoService.actualizarProducto(
                    editandoId,
                    producto
                );

                setMensaje('Producto actualizado correctamente.');
            } else {
                await productoService.crearProducto(producto);

                setMensaje('Producto registrado correctamente.');
            }

            cerrarFormulario();

            await cargarProductos();
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                'No fue posible guardar el producto. Verifica los datos ingresados.'
            );
        } finally {
            setGuardando(false);
        }
    };

    const eliminarProducto = async (idProducto) => {
        if (!puedeGestionarProductos) return;

        const resultado = await Swal.fire({
            title: '¿Eliminar producto?',
            text: 'Esta acción eliminará el producto del inventario.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#F97316',
            cancelButtonColor: '#6c757d',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar',
            reverseButtons: true
        });

        if (!resultado.isConfirmed) {
            return;
        }

        try {
            await productoService.eliminarProducto(idProducto);

            await cargarProductos();

            Swal.fire({
                title: '¡Producto eliminado!',
                text: 'El producto se eliminó correctamente.',
                icon: 'success',
                confirmButtonColor: '#F97316'
            });

        } catch (err) {
            console.error(err);

            Swal.fire({
                title: 'Error',
                text: err.response?.data?.message ||
                    'No fue posible eliminar el producto.',
                icon: 'error',
                confirmButtonColor: '#F97316'
            });
        }
    };

    const productosFiltrados = productos.filter((producto) => {
        const texto = busqueda.toLowerCase();

        return (
            producto.nombreProducto?.toLowerCase().includes(texto) ||
            producto.descripcionProducto?.toLowerCase().includes(texto)
        );
    });

    const formatoPrecio = (precio) => {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            maximumFractionDigits: 0
        }).format(precio);
    };

    return (
        <>
            <div className="zg-page-header">
                <div>
                    <h1>Productos</h1>
                    <p>Administración del inventario de Zona Grinta</p>
                </div>

                {puedeGestionarProductos && (
                    <button
                        className="btn btn-zg"
                        onClick={abrirFormularioNuevo}
                    >
                        <i className="bi bi-plus-lg me-2"></i>
                        Nuevo producto
                    </button>
                )}
            </div>

            {mensaje && (
                <div className="alert alert-success">
                    <i className="bi bi-check-circle me-2"></i>
                    {mensaje}
                </div>
            )}

            {error && (
                <div className="alert alert-danger">
                    <i className="bi bi-exclamation-triangle me-2"></i>
                    {error}
                </div>
            )}

            {mostrarFormulario && puedeGestionarProductos && (
                <div className="card mb-4">
                    <div className="card-header bg-white py-3">
                        <h5 className="mb-0 fw-bold">
                            <i className="bi bi-box-seam text-zg me-2"></i>

                            {editandoId !== null
                                ? 'Editar producto'
                                : 'Nuevo producto'}
                        </h5>
                    </div>

                    <div className="card-body">
                        <form onSubmit={guardarProducto}>
                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label className="form-label">
                                        Nombre del producto
                                    </label>

                                    <input
                                        type="text"
                                        name="nombreProducto"
                                        className="form-control"
                                        maxLength="100"
                                        required
                                        value={formulario.nombreProducto}
                                        onChange={manejarCambio}
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">
                                        Categoría
                                    </label>

                                    <select
                                        name="idCategoria"
                                        className="form-select"
                                        required
                                        value={formulario.idCategoria}
                                        onChange={manejarCambio}
                                    >
                                        <option value="">
                                            Seleccionar categoría
                                        </option>

                                        {categorias.map((categoria) => (
                                            <option
                                                key={categoria.idCategoria}
                                                value={categoria.idCategoria}
                                            >
                                                {categoria.nombreCategoria}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="col-12">
                                    <label className="form-label">
                                        Descripción
                                    </label>

                                    <textarea
                                        name="descripcionProducto"
                                        className="form-control"
                                        rows="3"
                                        maxLength="255"
                                        required
                                        value={formulario.descripcionProducto}
                                        onChange={manejarCambio}
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">
                                        Precio (COP)
                                    </label>

                                    <input
                                        type="number"
                                        name="precioProducto"
                                        className="form-control"
                                        min="0"
                                        step="1"
                                        required
                                        value={formulario.precioProducto}
                                        onChange={manejarCambio}
                                    />
                                </div>

                                <div className="col-md-6">
                                    <label className="form-label">
                                        Stock
                                    </label>

                                    <input
                                        type="number"
                                        name="stock"
                                        className="form-control"
                                        min="0"
                                        step="1"
                                        required
                                        value={formulario.stock}
                                        onChange={manejarCambio}
                                    />
                                </div>
                            </div>

                            <div className="mt-3 text-secondary small">
                                <i className="bi bi-info-circle me-2"></i>
                                El estado del producto se asignará
                                automáticamente según el stock.
                            </div>

                            <div className="d-flex justify-content-end gap-2 mt-4">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={cerrarFormulario}
                                    disabled={guardando}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="btn btn-zg"
                                    disabled={guardando}
                                >
                                    {guardando ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Guardando...
                                        </>
                                    ) : (
                                        <>
                                            <i className="bi bi-check-lg me-2"></i>
                                            Guardar producto
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="card">
                <div className="card-header bg-white py-3">
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
                        <h5 className="mb-0 fw-bold">
                            <i className="bi bi-box-seam text-zg me-2"></i>
                            Listado de productos
                        </h5>

                        <div className="zg-search">
                            <i className="bi bi-search"></i>

                            <input
                                type="text"
                                className="form-control"
                                placeholder="Buscar producto..."
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                <div className="card-body p-0">
                    {cargando ? (
                        <div className="text-center py-5">
                            <div className="spinner-border text-zg"></div>

                            <p className="mt-3 text-secondary">
                                Cargando productos...
                            </p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover align-middle mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th>ID</th>
                                        <th>Producto</th>
                                        <th>Categoría</th>
                                        <th>Precio</th>
                                        <th>Stock</th>
                                        <th>Estado</th>

                                        {puedeGestionarProductos && (
                                            <th>Acciones</th>
                                        )}
                                    </tr>
                                </thead>

                                <tbody>
                                    {productosFiltrados.map((producto) => (
                                        <tr key={producto.idProducto}>
                                            <td>{producto.idProducto}</td>

                                            <td>
                                                <div className="fw-semibold">
                                                    {producto.nombreProducto}
                                                </div>

                                                <small className="text-secondary">
                                                    {producto.descripcionProducto}
                                                </small>
                                            </td>

                                            <td>
                                                {producto.categoria?.nombreCategoria}
                                            </td>

                                            <td className="fw-semibold">
                                                {formatoPrecio(producto.precioProducto)}
                                            </td>

                                            <td>{producto.stock}</td>

                                            <td>
                                                <span
                                                    className={`badge ${
                                                        producto.estadoProducto === 'Disponible'
                                                            ? 'text-bg-success'
                                                            : 'text-bg-danger'
                                                    }`}
                                                >
                                                    {producto.estadoProducto}
                                                </span>
                                            </td>

                                            {puedeGestionarProductos && (
                                                <td>
                                                    <button
                                                        className="btn btn-sm btn-outline-primary me-2"
                                                        title="Editar producto"
                                                        onClick={() => editarProducto(producto)}
                                                    >
                                                        <i className="bi bi-pencil"></i>
                                                    </button>

                                                    <button
                                                        className="btn btn-sm btn-outline-danger"
                                                        title="Eliminar producto"
                                                        onClick={() => eliminarProducto(producto.idProducto)}
                                                    >
                                                        <i className="bi bi-trash"></i>
                                                    </button>
                                                </td>
                                            )}
                                        </tr>
                                    ))}

                                    {productosFiltrados.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={puedeGestionarProductos ? 7 : 6}
                                                className="text-center py-5"
                                            >
                                                <i className="bi bi-inbox fs-2 text-secondary"></i>

                                                <p className="mt-2 mb-0 text-secondary">
                                                    No se encontraron productos.
                                                </p>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="card-footer bg-white text-secondary">
                    Total de productos:{' '}
                    <strong>{productosFiltrados.length}</strong>
                </div>
            </div>
        </>
    );
}

export default Productos;
