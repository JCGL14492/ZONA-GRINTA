
import { useState } from 'react';

import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

function AdminLayout({
    children,
    activePage,
    onNavigate,
    usuario,
    onLogout
}) {

    const [collapsed, setCollapsed] = useState(false);

    return (
        <div className="zg-layout">

            <Sidebar
                activePage={activePage}
                onNavigate={onNavigate}
                collapsed={collapsed}
                usuario={usuario}
            />

            <div className={`zg-main ${collapsed ? 'zg-main-expanded' : ''}`}>

                <Navbar
                    onToggleSidebar={() => setCollapsed(!collapsed)}
                    usuario={usuario}
                    onLogout={onLogout}
                />

                <main className="zg-content">
                    {children}
                </main>

                <footer className="zg-footer">

                    <span>
                        © 2026 Zona Grinta
                    </span>

                    <span>
                        Sistema de gestión deportiva
                    </span>

                </footer>

            </div>

        </div>
    );
}

export default AdminLayout;
