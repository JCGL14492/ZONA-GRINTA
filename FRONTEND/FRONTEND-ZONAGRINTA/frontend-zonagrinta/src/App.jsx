
import { useState } from 'react';

import AdminLayout from './layouts/AdminLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Productos from './pages/Productos';
import Clientes from './pages/Clientes';
import Ventas from './pages/Ventas';
import Usuarios from './pages/Usuarios';

function App() {

    // Recuperar la sesión almacenada al iniciar la aplicación
    const [usuario, setUsuario] = useState(() => {
        try {
            const usuarioGuardado = localStorage.getItem('usuarioZonaGrinta');

            return usuarioGuardado
                ? JSON.parse(usuarioGuardado)
                : null;

        } catch (error) {
            console.error('Error al recuperar la sesión:', error);

            localStorage.removeItem('usuarioZonaGrinta');

            return null;
        }
    });

    const [activePage, setActivePage] = useState(() => {

        try {
            const usuarioGuardado = localStorage.getItem('usuarioZonaGrinta');

            if (!usuarioGuardado) return '';

            const usuarioRecuperado = JSON.parse(usuarioGuardado);

            return usuarioRecuperado?.activo
                ? obtenerPaginaInicial(usuarioRecuperado.nombreRol)
                : '';

        } catch {
            return '';
        }
    });

    // Módulos permitidos para cada rol
    const permisosPorRol = {
        'Gerente': [
            'Dashboard',
            'Usuarios',
            'Clientes',
            'Productos',
            'Ventas'
        ],
        'Cajero': [
            'Clientes',
            'Ventas'
        ],
        'Jefe de Bodega': [
            'Productos'
        ],
        'Vendedor': [
            'Productos'
        ]
    };

    // Página inicial según el rol
    function obtenerPaginaInicial(rol) {
        switch (rol) {
            case 'Gerente':
                return 'Dashboard';

            case 'Cajero':
                return 'Ventas';

            case 'Jefe de Bodega':
            case 'Vendedor':
                return 'Productos';

            default:
                return '';
        }
    }

    // Inicio de sesión exitoso
    const manejarLogin = (usuarioAutenticado) => {

        const nuevoUsuario = {
            idUsuario: usuarioAutenticado.idUsuario,
            nombreUsuario: usuarioAutenticado.nombreUsuario,
            correo: usuarioAutenticado.correo,
            idRol: usuarioAutenticado.idRol,
            nombreRol: usuarioAutenticado.nombreRol,
            activo: usuarioAutenticado.activo
        };

        // Guardar únicamente los datos necesarios
        localStorage.setItem(
            'usuarioZonaGrinta',
            JSON.stringify(nuevoUsuario)
        );

        setUsuario(nuevoUsuario);

        setActivePage(
            obtenerPaginaInicial(nuevoUsuario.nombreRol)
        );
    };

    // Cerrar sesión
    const manejarLogout = () => {

        localStorage.removeItem('usuarioZonaGrinta');

        setUsuario(null);
        setActivePage('');
    };

    // Validar permisos de navegación
    const manejarNavegacion = (pagina) => {

        const paginasPermitidas =
            permisosPorRol[usuario?.nombreRol] || [];

        if (paginasPermitidas.includes(pagina)) {
            setActivePage(pagina);
        }
    };

    // Si no hay sesión, mostrar el login
    if (!usuario) {
        return <Login onLogin={manejarLogin} />;
    }

    // Validar que el usuario almacenado esté activo
    if (!usuario.activo || !permisosPorRol[usuario.nombreRol]) {
        manejarLogout();

        return <Login onLogin={manejarLogin} />;
    }

    return (
        <AdminLayout
            activePage={activePage}
            onNavigate={manejarNavegacion}
            usuario={usuario}
            onLogout={manejarLogout}
        >

            {activePage === 'Dashboard' && (
                <Dashboard />
            )}

            {activePage === 'Productos' && (
                <Productos usuario={usuario} />
            )}

            {activePage === 'Clientes' && (
                <Clientes />
            )}

            {activePage === 'Ventas' && (
                <Ventas />
            )}

            {activePage === 'Usuarios' && (
                <Usuarios />
            )}

        </AdminLayout>
    );
}

export default App;
