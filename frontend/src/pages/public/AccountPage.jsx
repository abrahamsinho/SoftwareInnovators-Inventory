import { useSearchParams } from 'react-router-dom';

export default function AccountPage({ user }) {
  const [searchParams] = useSearchParams();
  const oauthSuccess = searchParams.get('oauth') === 'success';

  return (
    <main className="content-page">
      <div className="page-heading">
        <p className="page-eyebrow">TU ESPACIO</p>
        <h1>Información de usuario</h1>
        <p>Administra tu acceso y consulta los datos de tu cuenta.</p>
      </div>

      {oauthSuccess && (
        <div className="success-alert" role="status">
          <i className="bi bi-check-circle-fill" aria-hidden="true" />
          Sesión iniciada correctamente.
        </div>
      )}

      <section className="account-card">
        <div className="account-avatar">{user.name?.trim()?.[0]?.toUpperCase() || 'U'}</div>
        <div className="account-details">
          <span className="account-label">Nombre</span>
          <strong>{user.name}</strong>
          <span className="account-label">Correo electrónico</span>
          <strong>{user.email}</strong>
          <span className="account-label">Tipo de cuenta</span>
          <strong>{user.role === 'admin' ? 'Administrador' : 'Usuario'}</strong>
        </div>
        <span className="account-status"><i className="bi bi-shield-check" aria-hidden="true" /> Cuenta activa</span>
      </section>
    </main>
  );
}
