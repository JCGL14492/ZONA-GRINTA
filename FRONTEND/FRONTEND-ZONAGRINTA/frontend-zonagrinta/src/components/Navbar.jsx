
function Navbar({ onToggleSidebar, usuario, onLogout }) {

    return (
        <header className="zg-navbar">

            <div className="d-flex align-items-center gap-3">

                <button
                    className="zg-menu-toggle"
                    onClick={onToggleSidebar}
                    title="Mostrar u ocultar menú"
                >
                    <i className="bi bi-list"></i>
                </button>

                <span className="zg-navbar-title">
                    Panel administrativo
                </span>

            </div>

            <div className="d-flex align-items-center gap-3">

                <div className="zg-user-info">
                    <i className="bi bi-person-circle"></i>

                    <div className="d-flex flex-column">
                        <span>
                            {usuario?.nombreUsuario || 'Usuario'}
                        </span>

                        <small className="text-muted">
                            {usuario?.nombreRol || ''}
                        </small>
                    </div>
                </div>

                <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    onClick={onLogout}
                    title="Cerrar sesión"
                >
                    <i className="bi bi-box-arrow-right me-1"></i>
                    Salir
                </button>

            </div>

        </header>
    );
}

export default Navbar;
