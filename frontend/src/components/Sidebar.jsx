import { NavLink } from 'react-router-dom';
import '../components/sidebar.css';

export default function Sidebar({ user, open, onClose, onLogout }) {
  const links = user?.role === 'admin'
    ? [
      { to: '/admin/chat', label: 'Mensajes', icon: 'bi-chat-left-text' },
      { to: '/admin/solicitudes', label: 'Solicitudes', icon: 'bi-inbox' },
      { to: '/admin/usuarios', label: 'Usuarios', icon: 'bi-people' },
      { to: '/softwares', label: 'Softwares', icon: 'bi-grid-1x2' },
      { to: '/contacto', label: 'Contacto', icon: 'bi-chat-dots' }
    ]
    : [
      { to: '/softwares', label: 'Softwares', icon: 'bi-grid-1x2' },
      ...(user ? [{ to: '/chat', label: 'Chat', icon: 'bi-chat-dots' }] : []),
      { to: '/contacto', label: 'Contacto', icon: 'bi-chat-dots' }
    ];

  return (
    <aside className={`sidebar${open ? ' sidebar-open' : ''}`} aria-label="Navegación principal">
      <NavLink className="sidebar-brand" to="/" onClick={onClose}>
        <img src="/logo-Software-Innovators-Inventory.png" alt="Software Innovators Inventory" />
      </NavLink>

      <div className="sidebar-section-label">{user?.role === 'admin' ? 'ADMINISTRACIÓN' : 'MENÚ PRINCIPAL'}</div>
      <nav className="sidebar-nav">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => `sidebar-link${isActive ? ' sidebar-link-active' : ''}`}
            onClick={onClose}
          >
            <i className={`bi ${link.icon}`} aria-hidden="true" />
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        {user ? (
          <>
            <div className="sidebar-section-label">TU CUENTA</div>
            <NavLink
              to="/cuenta"
              className={({ isActive }) => `sidebar-user${isActive ? ' sidebar-user-active' : ''}`}
              onClick={onClose}
            >
              <span className="user-avatar">{user.name?.trim()?.[0]?.toUpperCase() || 'U'}</span>
              <span className="sidebar-user-copy">
                <strong>{user.name}</strong>
                <small>Información de usuario</small>
              </span>
              <i className="bi bi-chevron-right" aria-hidden="true" />
            </NavLink>
            <button className="sidebar-link sidebar-logout" type="button" onClick={onLogout}>
              <i className="bi bi-box-arrow-left" aria-hidden="true" />
              <span>Cerrar sesión</span>
            </button>
          </>
        ) : (
          <>
            <NavLink className="sidebar-login" to="/login" onClick={onClose}>
              <i className="bi bi-box-arrow-in-right" aria-hidden="true" />
              Iniciar sesión
            </NavLink>
            <p className="sidebar-register-prompt">
              ¿Aún no tienes cuenta? <NavLink to="/registro" onClick={onClose}>Regístrate</NavLink>
            </p>
          </>
        )}
        <div className="sidebar-footer">
          <span className="footer-dot" />
          Ideas que se convierten en software
        </div>
      </div>
    </aside>
  );
}
