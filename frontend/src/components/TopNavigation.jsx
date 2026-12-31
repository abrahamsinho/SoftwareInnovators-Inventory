import { NavLink } from 'react-router-dom';
import logo from '../assets/Iconos/logo.png';
import '../styles/topNavigation.css';

const links = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/softwares', label: 'Soluciones' },
  { to: '/chat', label: 'Chat' },
  { to: '/quienes-somos', label: 'Quiénes somos' }
];

export default function TopNavigation({ user, onLogout }) {
  return (
    <header className="top-navigation">
      <NavLink className="top-navigation-brand" to="/" aria-label="Software Innovators Inventory, inicio">
        <img src={logo} alt="Software Innovators Inventory" />
      </NavLink>

      <nav className="top-navigation-links" aria-label="Navegación principal">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => `top-navigation-link${isActive ? ' top-navigation-link-active' : ''}`}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="top-navigation-actions">
        {user ? (
          <>
            {user.role === 'admin' ? (
              <NavLink className="top-navigation-account" to="/admin/chat">
                <i className="bi bi-speedometer2" aria-hidden="true" />
                <span>Panel admin</span>
              </NavLink>
            ) : (
              <>
                <NavLink className="top-navigation-account" to="/cuenta">
                  <span className="top-navigation-avatar">{user.name?.trim()?.[0]?.toUpperCase() || 'U'}</span>
                  <span>Mi cuenta</span>
                </NavLink>
              </>
            )}
            <button className="top-navigation-logout" type="button" onClick={onLogout} aria-label="Cerrar sesión">
              <i className="bi bi-box-arrow-right" aria-hidden="true" />
              <span>Salir</span>
            </button>
          </>
        ) : (
          <>
            <NavLink className="top-navigation-login" to="/login">Iniciar sesión</NavLink>
            <NavLink className="top-navigation-register" to="/registro">Crear cuenta</NavLink>
          </>
        )}
      </div>
    </header>
  );
}
