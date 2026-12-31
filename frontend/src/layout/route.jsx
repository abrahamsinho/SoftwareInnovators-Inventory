import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import AccountPage from '../pages/public/AccountPage.jsx';
import AboutPage from '../pages/public/AboutPage.jsx';
import AuthPage from '../pages/public/AuthPage.jsx';
import ChatPage from '../pages/public/ChatPage.jsx';
import DetalleSoftware from '../pages/public/DetalleSoftware.jsx';
import HomePage from '../pages/public/HomePage.jsx';
import PlaceholderPage from '../pages/public/PlaceholderPage.jsx';
import Softwares from '../pages/public/Softwares.jsx';
import AdminChatPage from '../pages/admin/AdminChatPage.jsx';
import AdminLayout from '../pages/admin/AdminLayout.jsx';
import AdminRequestsPage from '../pages/admin/AdminRequestsPage.jsx';
import AdminUsersPage from '../pages/admin/AdminUsersPage.jsx';

function homeForUser(user) {
  return user?.role === 'admin' ? '/admin/chat' : '/cuenta';
}

export default function AppRoutes({ user, setUser, providers, providerError }) {
  const location = useLocation();
  const navigate = useNavigate();

  function authComplete(nextUser) {
    setUser(nextUser);
    navigate(location.state?.from || homeForUser(nextUser), { replace: true });
  }

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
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
      <Route path="/quienes-somos" element={<AboutPage />} />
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
  );
}
