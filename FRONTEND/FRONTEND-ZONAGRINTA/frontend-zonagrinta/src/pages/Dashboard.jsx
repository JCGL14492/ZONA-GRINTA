
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import dashboardService from '../services/dashboardService';

function Dashboard() {

    const [resumen, setResumen] = useState({
        totalVentas: 0,
        totalProductos: 0,
        totalClientes: 0,
        totalUsuarios: 0
    });

    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        const cargarResumen = async () => {
            try {
                const datos = await dashboardService.obtenerResumen();
                setResumen(datos);
            } catch (error) {
                console.error('Error al cargar el Dashboard:', error);

                Swal.fire(
                    'Error',
                    'No fue posible cargar la información del Dashboard.',
                    'error'
                );
            } finally {
                setCargando(false);
            }
        };

        cargarResumen();
    }, []);

    const stats = [
        {
            title: 'Ventas',
            value: resumen.totalVentas,
            icon: 'bi-cart-check',
            color: 'orange'
        },
        {
            title: 'Productos',
            value: resumen.totalProductos,
            icon: 'bi-box-seam',
            color: 'blue'
        },
        {
            title: 'Clientes',
            value: resumen.totalClientes,
            icon: 'bi-people',
            color: 'green'
        },
        {
            title: 'Usuarios',
            value: resumen.totalUsuarios,
            icon: 'bi-person-gear',
            color: 'purple'
        }
    ];

    return (
        <>
            <div className="zg-page-header">
                <div>
                    <h1>Dashboard</h1>
                    <p>Resumen general de Zona Grinta</p>
                </div>

                <span className="zg-breadcrumb">
                    Inicio / Dashboard
                </span>
            </div>

            <div className="row">
                {stats.map((stat) => (
                    <div className="col-xl-3 col-md-6 mb-4" key={stat.title}>
                        <div className="zg-stat-card">
                            <div>
                                <p>{stat.title}</p>
                                <h3>
                                    {cargando ? '...' : stat.value}
                                </h3>
                            </div>

                            <div className={`zg-stat-icon ${stat.color}`}>
                                <i className={`bi ${stat.icon}`}></i>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="card zg-welcome-card">
                <div className="card-body">
                    <div className="d-flex align-items-center gap-3">
                        <div className="zg-welcome-icon">
                            <i className="bi bi-lightning-charge-fill"></i>
                        </div>

                        <div>
                            <h4>¡Bienvenido a Zona Grinta!</h4>

                            <p className="mb-0">
                                Administra los productos, clientes, usuarios
                                y ventas de tu tienda deportiva desde un
                                solo lugar.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

export default Dashboard;
