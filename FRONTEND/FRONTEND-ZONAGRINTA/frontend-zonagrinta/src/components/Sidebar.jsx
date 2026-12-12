
function Sidebar({ activePage, onNavigate, collapsed, usuario }) {

    const menuItems = [
        {
            name: 'Dashboard',
            icon: 'bi-speedometer2',
            label: 'Inicio',
            roles: ['Gerente']
        },
        {
            name: 'Usuarios',
            icon: 'bi-people',
            label: 'Usuarios',
            roles: ['Gerente']
        },
        {
            name: 'Clientes',
            icon: 'bi-person-vcard',
            label: 'Clientes',
            roles: ['Gerente', 'Cajero']
        },
        {
            name: 'Productos',
            icon: 'bi-box-seam',
            label: 'Productos',
            roles: ['Gerente', 'Jefe de Bodega', 'Vendedor']
        },
        {
            name: 'Ventas',
            icon: 'bi-cart3',
            label: 'Ventas',
            roles: ['Gerente', 'Cajero']
        }
    ];

    const rolUsuario = usuario?.nombreRol;

    const menuFiltrado = menuItems.filter((item) =>
        item.roles.includes(rolUsuario)
    );

    return (
        <aside className={`zg-sidebar ${collapsed ? 'zg-sidebar-collapsed' : ''}`}>

            <div className="zg-sidebar-brand">
                <i className="bi bi-lightning-charge-fill"></i>
                {!collapsed && <span>ZONA GRINTA</span>}
            </div>

            <div className="zg-sidebar-section">

                {!collapsed && <small>MENÚ PRINCIPAL</small>}

                <nav>
                    {menuFiltrado.map((item) => (
                        <button
                            key={item.name}
                            className={`zg-menu-item ${
                                activePage === item.name ? 'active' : ''
                            }`}
                            onClick={() => onNavigate(item.name)}
                            title={collapsed ? item.label : ''}
                        >
                            <i className={`bi ${item.icon}`}></i>

                            {!collapsed && <span>{item.label}</span>}
                        </button>
                    ))}
                </nav>
            </div>

            <div className="zg-sidebar-footer">
                <i className="bi bi-shield-check"></i>
                {!collapsed && <span>Sistema administrativo</span>}
            </div>

        </aside>
    );
}

export default Sidebar;
