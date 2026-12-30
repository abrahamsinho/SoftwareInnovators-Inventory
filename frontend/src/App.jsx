import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { authApi } from './services/api.js';
import Sidebar from './components/Sidebar.jsx';
import AuthPage from './pages/AuthPage.jsx';
import AccountPage from './pages/AccountPage.jsx';
import PlaceholderPage from './pages/PlaceholderPage.jsx';
import Softwares from './pages/Softwares.jsx';
import DetalleSoftware from './pages/DetalleSoftware.jsx';
import PrototipadoIA from './pages/PrototipadoIA.jsx';
import ChatPage from './pages/ChatPage.jsx';
import AdminLayout from './pages/AdminLayout.jsx';
import AdminChatPage from './pages/AdminChatPage.jsx';
import AdminRequestsPage from './pages/AdminRequestsPage.jsx';
import AdminUsersPage from './pages/AdminUsersPage.jsx';

function AppShell({ user, setUser, providers, startupError, providerError }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [actionError, setActionError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const homeForUser = (currentUser) => currentUser?.role === 'admin' ? '/admin/chat' : '/cuenta';

  async function logout() {
    setActionError('');
    try {
      await authApi.logout();
      setUser(null);
      setMenuOpen(false);
      navigate('/login', { replace: true });
    } catch (error) {
      setActionError(error.message || 'No se pudo cerrar la sesión.');
    }
  }

  function authComplete(nextUser) {
    setUser(nextUser);
    navigate(location.state?.from || homeForUser(nextUser), { replace: true });
  }

  return (
    <div className="app-shell">
      <Sidebar
        user={user}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onLogout={logout}
      />
      {menuOpen && (
        <button
          className="sidebar-backdrop"
          type="button"
          aria-label="Cerrar menú"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div className="app-main">
        <header className="mobile-header">
          <button
            className="mobile-menu-button"
            type="button"
            aria-label="Abrir menú"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <i className="bi bi-list" aria-hidden="true" />
          </button>
          <img
            className="mobile-brand"
            src="/logo-Software-Innovators-Inventory.png"
            alt="Software Innovators Inventory"
          />
          <span className="mobile-header-spacer" />
        </header>

        {(startupError || actionError) && (
          <div className="global-alert" role="alert">
            <i className="bi bi-exclamation-circle" aria-hidden="true" />
            <span>{actionError || startupError}</span>
          </div>
        )}

        <Routes>
          <Route
            path="/"
            element={<Navigate to={`${user ? homeForUser(user) : '/login'}${location.search}`} replace />}
          />
          <Route
            path="/login"
            element={user ? <Navigate to={homeForUser(user)} replace /> : (
              <AuthPage
                mode="login"
                providers={providers}
                providerError={providerError}
                onAuthenticated={authComplete}
              />
            )}
          />
          <Route
            path="/registro"
            element={user ? <Navigate to={homeForUser(user)} replace /> : (
              <AuthPage
                mode="register"
                providers={providers}
                providerError={providerError}
                onAuthenticated={authComplete}
              />
            )}
          />
          <Route
            path="/cuenta"
            element={user ? <AccountPage user={user} /> : <Navigate to="/login" replace />}
          />
          <Route path="/softwares" element={<Softwares />} />
          <Route path="/softwares/:slug" element={<DetalleSoftware user={user} />} />
          <Route path="/prototipado-ia" element={<PrototipadoIA user={user} />} />
          <Route path="/chat" element={<ChatPage user={user} />} />
          <Route
            path="/admin"
            element={user?.role === 'admin' ? <AdminLayout user={user} /> : <Navigate to={user ? homeForUser(user) : '/login'} replace />}
          >
            <Route index element={<Navigate to="chat" replace />} />
            <Route path="chat" element={<AdminChatPage user={user} />} />
            <Route path="solicitudes" element={<AdminRequestsPage />} />
            <Route path="usuarios" element={<AdminUsersPage currentUser={user} />} />
          </Route>
          <Route path="/contacto" element={<PlaceholderPage section="Contacto" />} />
          <Route path="*" element={<PlaceholderPage section="Página no encontrada" />} />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [providers, setProviders] = useState(null);
  const [startupError, setStartupError] = useState('');
  const [providerError, setProviderError] = useState('');
  const [sessionChecked, setSessionChecked] = useState(false);

  useEffect(() => {
    let active = true;

    authApi.me()
      .then((response) => {
        if (active) setUser(response.data.user);
      })
      .catch((error) => {
        if (!active) return;
        if (error.status === 401) {
          setUser(null);
          return;
        }
        setStartupError('No se pudo verificar la sesión. Confirma que el backend esté iniciado.');
      })
      .finally(() => {
        if (active) setSessionChecked(true);
      });

    authApi.providers()
      .then((response) => {
        if (active) setProviders(response.data);
      })
      .catch(() => {
        if (active) setProviderError('No se pudo consultar la configuración de acceso social.');
      });

    return () => {
      active = false;
    };
  }, []);

  if (!sessionChecked) {
    return (
      <main className="boot-screen" aria-label="Cargando aplicación">
        <span className="loading-mark" />
        <p>Preparando tu espacio...</p>
      </main>
    );
  }

  return (
    <BrowserRouter>
      <AppShell
        user={user}
        setUser={setUser}
        providers={providers}
        startupError={startupError}
        providerError={providerError}
      />
    </BrowserRouter>
  );
}
