import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiUrl, authApi } from '../../services/api.js';
import '../../styles/auth.css';

const providerButtons = [
  { id: 'google', label: 'Google', icon: 'bi-google' },
  { id: 'microsoft', label: 'Microsoft', icon: 'bi-microsoft' }
];

export default function AuthPage({ mode, providers, providerError, onAuthenticated }) {
  const isRegister = mode === 'register';
  const [searchParams] = useSearchParams();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const oauthFailed = searchParams.get('oauth') === 'error';
  const oauthSessionMissing = searchParams.get('oauth') === 'success';

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const response = isRegister
        ? await authApi.register({ name: name.trim(), email: email.trim(), password })
        : await authApi.login({ email: email.trim(), password });
      onAuthenticated(response.data.user);
    } catch (requestError) {
      setError(requestError instanceof TypeError
        ? 'No se pudo conectar con el backend. Verifica que esté iniciado e inténtalo de nuevo.'
        : requestError.message || 'No se pudo completar la solicitud.');
    } finally {
      setSubmitting(false);
    }
  }

  function startOAuth(provider) {
    window.location.assign(apiUrl(`/auth/${provider}`));
  }

  return (
    <main className="auth-page">
      <section className="auth-intro" aria-label="Bienvenida">
        <span className="auth-eyebrow"><span /> SOFTWARE INNOVATORS INVENTORY</span>
        <h1>Las ideas merecen convertirse en algo real.</h1>
        <p>
          Explora software, crea prototipos con IA y lleva tus proyectos al siguiente nivel.
        </p>
        <div className="auth-feature">
          <span className="auth-feature-icon"><i className="bi bi-lightning-charge-fill" aria-hidden="true" /></span>
          <span>
            <strong>Tu espacio para innovar</strong>
            <small>Todo comienza con una buena idea.</small>
          </span>
        </div>
        <div className="auth-orbit auth-orbit-one" />
        <div className="auth-orbit auth-orbit-two" />
      </section>

      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-card-heading">
          <span className="auth-card-mark"><i className={`bi ${isRegister ? 'bi-person-plus' : 'bi-person'}`} aria-hidden="true" /></span>
          <p className="auth-kicker">{isRegister ? 'ÚNETE A LA COMUNIDAD' : 'QUÉ BUENO VERTE DE NUEVO'}</p>
          <h2 id="auth-title">{isRegister ? 'Crea tu cuenta' : 'Inicia sesión'}</h2>
          <p className="auth-description">
            {isRegister ? 'Regístrate para empezar a crear y explorar.' : 'Ingresa tus datos para continuar.'}
          </p>
        </div>

        {(oauthFailed || oauthSessionMissing || error) && (
          <div className="form-alert" role="alert">
            <i className="bi bi-exclamation-circle" aria-hidden="true" />
            <span>
              {error || (oauthSessionMissing
                ? 'El proveedor completó el acceso, pero no se pudo recuperar la sesión. Verifica la configuración de cookies y vuelve a intentarlo.'
                : 'No se pudo completar el acceso social. Comprueba la configuración de la cuenta e inténtalo de nuevo.')}
            </span>
          </div>
        )}

        <div className="social-buttons">
          {providerButtons.map((provider) => {
            const enabled = providers?.[provider.id] === true;
            return (
              <button
                className="social-button"
                key={provider.id}
                type="button"
                disabled={!enabled}
                title={enabled ? `Continuar con ${provider.label}` : `${provider.label} aún no está configurado en el backend`}
                onClick={() => startOAuth(provider.id)}
              >
                <i className={`bi ${provider.icon}`} aria-hidden="true" />
                <span>{isRegister ? 'Continuar con' : 'Entrar con'} {provider.label}</span>
              </button>
            );
          })}
        </div>
        {providers && (!providers.google || !providers.microsoft) && (
          <p className="provider-note">
            Los botones se habilitan cuando sus credenciales OAuth estén configuradas en el backend.
          </p>
        )}
        {providerError && <p className="provider-note" role="status">{providerError}</p>}

        <div className="form-divider"><span>o con tu correo</span></div>

        <form className="auth-form" onSubmit={submit}>
          {isRegister && (
            <label className="field-group">
              <span>Nombre completo</span>
              <span className="input-wrap">
                <i className="bi bi-person" aria-hidden="true" />
                <input
                  autoComplete="name"
                  maxLength={100}
                  minLength={2}
                  name="name"
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Tu nombre"
                  required
                  value={name}
                />
              </span>
            </label>
          )}

          <label className="field-group">
            <span>Correo electrónico</span>
            <span className="input-wrap">
              <i className="bi bi-envelope" aria-hidden="true" />
              <input
                autoComplete="email"
                name="email"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nombre@correo.com"
                required
                type="email"
                value={email}
              />
            </span>
          </label>

          <label className="field-group">
            <span>Contraseña</span>
            <span className="input-wrap">
              <i className="bi bi-lock" aria-hidden="true" />
              <input
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                maxLength={72}
                minLength={isRegister ? 8 : undefined}
                name="password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder={isRegister ? 'Mínimo 8 caracteres' : 'Ingresa tu contraseña'}
                required
                type={passwordVisible ? 'text' : 'password'}
                value={password}
              />
              <button
                aria-label={passwordVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                className="password-toggle"
                onClick={() => setPasswordVisible((visible) => !visible)}
                type="button"
              >
                <i className={`bi ${passwordVisible ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
              </button>
            </span>
          </label>

          {!isRegister && (
            <div className="form-options">
              <span className="secure-hint"><i className="bi bi-shield-check" aria-hidden="true" /> Acceso seguro</span>
            </div>
          )}

          <button className="submit-button" type="submit" disabled={submitting}>
            {submitting ? (
              <><span className="button-spinner" /> Procesando...</>
            ) : (
              <>{isRegister ? 'Crear cuenta' : 'Iniciar sesión'} <i className="bi bi-arrow-right" aria-hidden="true" /></>
            )}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister ? '¿Ya estás registrado?' : '¿Aún no tienes cuenta?'}{' '}
          <Link to={isRegister ? '/login' : '/registro'}>
            {isRegister ? 'Inicia sesión' : 'Regístrate'}
          </Link>
        </p>
      </section>
    </main>
  );
}
