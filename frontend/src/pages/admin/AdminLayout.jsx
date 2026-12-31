import { NavLink, Outlet } from 'react-router-dom';
import '../../styles/admin.css';

const sections = [
  { to: '/admin/chat', label: 'Mensajes', icon: 'bi-chat-left-text' },
  { to: '/admin/solicitudes', label: 'Solicitudes', icon: 'bi-inbox' },
  { to: '/admin/usuarios', label: 'Usuarios', icon: 'bi-people' }
];

export default function AdminLayout({ user }) {
  return (
    <main className="content-page admin-page">
      <header className="admin-topbar">
        <div>
          <p className="page-eyebrow">ESPACIO DE GESTIÓN</p>
          <h1>Panel administrativo</h1>
        </div>
        <span className="admin-session"><i className="bi bi-shield-lock" aria-hidden="true" /> {user.name}</span>
      </header>
      <nav className="admin-tabs" aria-label="Secciones administrativas">
        {sections.map((section) => (
          <NavLink
            key={section.to}
            to={section.to}
            className={({ isActive }) => `admin-tab${isActive ? ' admin-tab-active' : ''}`}
          >
            <i className={`bi ${section.icon}`} aria-hidden="true" />
            {section.label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </main>
  );
}
