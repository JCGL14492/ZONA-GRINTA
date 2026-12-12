
import { useState } from 'react';
import Swal from 'sweetalert2';

import api from '../services/api';
import './Login.css';

function Login({ onLogin }) {

    const [nombreUsuario, setNombreUsuario] = useState('');
    const [password, setPassword] = useState('');
    const [cargando, setCargando] = useState(false);
    const [mostrarPassword, setMostrarPassword] = useState(false);

    const iniciarSesion = async (e) => {
        e.preventDefault();

        if (!nombreUsuario.trim() || !password) {
            Swal.fire(
                'Datos incompletos',
                'Ingresa tu nombre de usuario y contraseña.',
                'warning'
            );
            return;
        }

        try {
            setCargando(true);

            const respuesta = await api.post('/usuarios/login', {
                nombreUsuario: nombreUsuario.trim(),
                password: password
            });

            const usuario = respuesta.data;

            if (!usuario.activo) {
                Swal.fire(
                    'Acceso denegado',
                    'Tu cuenta se encuentra inactiva.',
                    'warning'
                );
                return;
            }

            onLogin(usuario);

        } catch (error) {
            console.error(error);

            if (error.response?.status === 401) {
                Swal.fire(
                    'Credenciales incorrectas',
                    'El nombre de usuario o la contraseña no son correctos, o la cuenta está inactiva.',
                    'error'
                );
            } else {
                Swal.fire(
                    'Error de conexión',
                    'No fue posible conectar con el servidor. Inténtalo nuevamente.',
                    'error'
                );
            }

        } finally {
            setCargando(false);
        }
    };

    return (
        <div className="zg-login-page">

            <div className="zg-login-container">

                {/* Panel de identidad de Zona Grinta */}
                <section className="zg-login-brand">

                    <div className="zg-brand-content">

                        <div className="zg-brand-logo">
                            <i className="bi bi-lightning-charge-fill"></i>
                        </div>

                        <div className="zg-brand-name">
                            ZONA GRINTA
                        </div>

                        <p className="zg-brand-subtitle">
                            Sistema de gestión administrativa
                        </p>
                        <div className="zg-brand-line"></div>

                        <h1>
                            SUPERA TUS LÍMITES.
                            <span>VIVE EL DEPORTE.</span>
                        </h1>

                        <p className="zg-brand-description">
                            Encuentra todo lo que necesitas para alcanzar
                            tus objetivos. Pasión, energía y rendimiento
                            en un solo lugar.
                        </p>

                        <div className="zg-brand-features">

                            <div className="zg-feature">
                                <i className="bi bi-trophy"></i>
                                <span>Rendimiento</span>
                            </div>

                            <div className="zg-feature">
                                <i className="bi bi-activity"></i>
                                <span>Energía</span>
                            </div>

                            <div className="zg-feature">
                                <i className="bi bi-bullseye"></i>
                                <span>Disciplina</span>
                            </div>

                        </div>

                    </div>

                    <div className="zg-brand-decoration zg-decoration-one"></div>
                    <div className="zg-brand-decoration zg-decoration-two"></div>

                    <div className="zg-brand-footer">
                        TU PASIÓN. TU ESFUERZO. TU GRINTA.
                    </div>

                </section>

                {/* Panel de inicio de sesión */}
                <section className="zg-login-form-section">

                    <div className="zg-login-form-wrapper">

                        <div className="zg-mobile-logo">
                            <i className="bi bi-lightning-charge-fill"></i>
                            <span>ZONA GRINTA</span>
                        </div>

                        <div className="zg-login-heading">
                            <span className="zg-login-overline">
                                SISTEMA ADMINISTRATIVO
                            </span>

                            <h2>¡Bienvenido de nuevo!</h2>

                            <p>
                                Ingresa tus credenciales para acceder
                                a la plataforma.
                            </p>
                        </div>

                        <form onSubmit={iniciarSesion}>

                            <div className="zg-form-group">

                                <label htmlFor="nombreUsuario">
                                    Nombre de usuario
                                </label>

                                <div className="zg-input-wrapper">

                                    <i className="bi bi-person"></i>

                                    <input
                                        id="nombreUsuario"
                                        type="text"
                                        placeholder="Ingresa tu usuario"
                                        value={nombreUsuario}
                                        onChange={(e) =>
                                            setNombreUsuario(e.target.value)
                                        }
                                        autoComplete="username"
                                        required
                                    />

                                </div>

                            </div>

                            <div className="zg-form-group">

                                <label htmlFor="password">
                                    Contraseña
                                </label>

                                <div className="zg-input-wrapper">

                                    <i className="bi bi-lock"></i>

                                    <input
                                        id="password"
                                        type={mostrarPassword ? 'text' : 'password'}
                                        placeholder="Ingresa tu contraseña"
                                        value={password}
                                        onChange={(e) =>
                                            setPassword(e.target.value)
                                        }
                                        autoComplete="current-password"
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="zg-password-toggle"
                                        onClick={() =>
                                            setMostrarPassword(!mostrarPassword)
                                        }
                                        title={
                                            mostrarPassword
                                                ? 'Ocultar contraseña'
                                                : 'Mostrar contraseña'
                                        }
                                    >
                                        <i className={`bi ${mostrarPassword
                                                ? 'bi-eye-slash'
                                                : 'bi-eye'
                                            }`}></i>
                                    </button>

                                </div>

                            </div>

                            <button
                                type="submit"
                                className="zg-login-button"
                                disabled={cargando}
                            >

                                {cargando ? (
                                    <>
                                        <span className="zg-login-spinner"></span>
                                        Verificando...
                                    </>
                                ) : (
                                    <>
                                        Iniciar sesión
                                        <i className="bi bi-arrow-right"></i>
                                    </>
                                )}

                            </button>

                        </form>

                        <div className="zg-login-security">
                            <i className="bi bi-shield-lock"></i>
                            Acceso exclusivo para personal autorizado
                        </div>

                    </div>

                    <div className="zg-login-copyright">
                        © 2026 Zona Grinta. Todos los derechos reservados.
                    </div>

                </section>

            </div>

        </div>
    );
}

export default Login;
