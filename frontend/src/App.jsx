import { useEffect, useState } from 'react';
import { BrowserRouter, useNavigate } from 'react-router-dom';
import { authApi } from './services/api.js';
import TopNavigation from './components/TopNavigation.jsx';
import WhatsAppButton from './components/WhatsAppButton.jsx';
import AppRoutes from './layout/route.jsx';

function AppShell({ user, setUser, providers, startupError, providerError }) {
  const [actionError, setActionError] = useState('');
  const navigate = useNavigate();

  async function logout() {
    setActionError('');
    try {
      await authApi.logout();
      setUser(null);
      navigate('/login', { replace: true });
    } catch (error) {
      setActionError(error.message || 'No se pudo cerrar la sesión.');
    }
  }

  return (
    <div className="app-shell">
      <TopNavigation user={user} onLogout={logout} />
      <WhatsAppButton />
      <div className="app-main">
        {(startupError || actionError) && (
          <div className="global-alert" role="alert">
            <i className="bi bi-exclamation-circle" aria-hidden="true" />
            <span>{actionError || startupError}</span>
          </div>
        )}

        <AppRoutes
          user={user}
          setUser={setUser}
          providers={providers}
          providerError={providerError}
        />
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
