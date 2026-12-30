import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getSoftwareBySlug } from './softwareCatalog.js';
import { requestsApi } from '../services/api.js';
import './software.css';

export default function DetalleSoftware({ user }) {
  const { slug } = useParams();
  const software = getSoftwareBySlug(slug);
  const [selectedImage, setSelectedImage] = useState(0);
  const [messageOpen, setMessageOpen] = useState(false);
  const [messagePending, setMessagePending] = useState(false);
  const [messageError, setMessageError] = useState('');
  const [messageSent, setMessageSent] = useState(false);

  if (!software) {
    return (
      <main className="content-page software-not-found">
        <p className="page-eyebrow">CATÁLOGO DE SOFTWARE</p>
        <h1>No encontramos ese software</h1>
        <Link className="software-back-link" to="/softwares">
          <i className="bi bi-arrow-left" aria-hidden="true" /> Volver al catálogo
        </Link>
      </main>
    );
  }

  const screenshot = software.gallery[selectedImage];
  const previousImage = () => {
    setSelectedImage((index) => (index - 1 + software.gallery.length) % software.gallery.length);
  };
  const nextImage = () => {
    setSelectedImage((index) => (index + 1) % software.gallery.length);
  };

  async function submitMessage(event) {
    event.preventDefault();
    setMessageError('');
    setMessagePending(true);
    const formData = new FormData(event.currentTarget);
    try {
      await requestsApi.create({
        name: user.name,
        email: user.email,
        details: `Mensaje sobre ${software.name}:\n\n${formData.get('details')}`
      });
      setMessageSent(true);
    } catch (error) {
      setMessageError(error.message || 'No se pudo enviar tu mensaje. Inténtalo de nuevo.');
    } finally {
      setMessagePending(false);
    }
  }

  return (
    <main className="content-page software-detail-page">
      <Link className="software-back-link" to="/softwares">
        <i className="bi bi-arrow-left" aria-hidden="true" /> Volver a softwares
      </Link>

      <header className="software-detail-heading">
        <p className="page-eyebrow">{software.category}</p>
        <div className="software-detail-title-row">
          <div>
            <h1>{software.name}</h1>
            <p>{software.salesSummary || software.summary}</p>
          </div>
        </div>
      </header>

      <div className="software-detail-layout">
        <section className="software-gallery" aria-label={`Capturas de ${software.name}`}>
          <div className="software-gallery-main">
            <img src={screenshot.src} alt={`${software.name}: ${screenshot.label}`} />
            <span className="gallery-caption">{screenshot.label}</span>
              <button
                aria-label="Ver imagen anterior"
                className="gallery-arrow gallery-arrow-previous"
                onClick={previousImage}
                type="button"
              >
                <i className="bi bi-chevron-left" aria-hidden="true" />
              </button>
              <button
                aria-label="Ver imagen siguiente"
                className="gallery-arrow gallery-arrow-next"
                onClick={nextImage}
                type="button"
              >
                <i className="bi bi-chevron-right" aria-hidden="true" />
              </button>
              <span className="gallery-position" aria-live="polite">
                {String(selectedImage + 1).padStart(2, '0')} / {String(software.gallery.length).padStart(2, '0')}
              </span>
          </div>
        </section>

        <aside className="software-overview">
          <p className="software-panel-label">PENSADO PARA TU NEGOCIO</p>
          <h2>Todo tu comercio, mejor organizado</h2>
          <p>{software.description}</p>

          <dl className="software-facts">
            <div>
              <dt><i className="bi bi-shop" aria-hidden="true" /> Ideal para</dt>
              <dd>{software.audience}</dd>
            </div>
            <div>
              <dt><i className="bi bi-check2-circle" aria-hidden="true" /> En un solo lugar</dt>
              <dd>Productos, inventario, ventas, clientes y comprobantes.</dd>
            </div>
          </dl>

          <Link
            className="software-prototype-link"
            to={`/prototipado-ia?base=${encodeURIComponent(software.slug)}`}
          >
            <span className="software-prototype-icon"><i className="bi bi-magic" aria-hidden="true" /></span>
            <span>
              <strong>Diseña tu versión ideal</strong>
              <small>Elige colores, agrega funciones y visualiza tu propuesta con IA.</small>
            </span>
            <span className="software-prototype-action">Personalizar <i className="bi bi-arrow-right" aria-hidden="true" /></span>
          </Link>

          <section className="software-contact-card" aria-labelledby="software-contact-title">
            <div className="software-contact-heading">
              <span className="software-contact-icon"><i className="bi bi-chat-heart" aria-hidden="true" /></span>
              <div>
                <h3 id="software-contact-title">¿Tienes alguna pregunta?</h3>
                <p>Conversemos sobre lo que tu negocio necesita.</p>
              </div>
            </div>
            <button
              aria-expanded={messageOpen}
              className="software-message-toggle"
              onClick={() => {
                setMessageOpen((open) => !open);
                setMessageError('');
              }}
              type="button"
            >
              <i className="bi bi-envelope" aria-hidden="true" />
              {messageOpen ? 'Cerrar mensaje' : 'Escribir al equipo'}
              <i className={`bi ${messageOpen ? 'bi-chevron-up' : 'bi-arrow-right'}`} aria-hidden="true" />
            </button>
            {messageOpen && (
              <div className="software-message-panel">
                {messageSent ? (
                  <div className="software-message-success" role="status">
                    <i className="bi bi-check-circle-fill" aria-hidden="true" />
                    <div><strong>Mensaje enviado</strong><p>Gracias por escribirnos. Nuestro equipo se pondrá en contacto contigo.</p></div>
                  </div>
                ) : user ? (
                  <form className="software-message-form" onSubmit={submitMessage}>
                    <p>Hola, {user.name}. ¿En qué podemos ayudarte?</p>
                    {messageError && <div className="request-error" role="alert">{messageError}</div>}
                    <label className="visually-hidden" htmlFor="software-message">Tu mensaje</label>
                    <textarea
                      autoFocus
                      id="software-message"
                      maxLength={4000}
                      name="details"
                      placeholder="Escribe tu consulta sobre este software..."
                      required
                      rows={3}
                    />
                    <button className="request-submit" disabled={messagePending} type="submit">
                      {messagePending ? 'Enviando mensaje...' : 'Enviar mensaje'}
                      {!messagePending && <i className="bi bi-send" aria-hidden="true" />}
                    </button>
                  </form>
                ) : (
                  <div className="request-login-prompt">
                    <i className="bi bi-person-lock" aria-hidden="true" />
                    <div>
                      <p>Inicia sesión para escribirle directamente a nuestro equipo.</p>
                      <Link to="/login" state={{ from: `/softwares/${software.slug}` }}>Iniciar sesión <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
                    </div>
                  </div>
                )}
              </div>
            )}
            <div className="software-contact-channels" aria-label="Otros canales de contacto">
              <span><i className="bi bi-whatsapp" aria-hidden="true" /> WhatsApp <small>Próximamente</small></span>
              <span><i className="bi bi-messenger" aria-hidden="true" /> Messenger <small>Próximamente</small></span>
            </div>
          </section>
        </aside>
      </div>

      <section className="software-features-section">
        <div className="software-section-heading">
          <div>
            <p className="page-eyebrow">HERRAMIENTAS PARA TU DÍA A DÍA</p>
            <h2>Funciones para gestionar tu negocio</h2>
          </div>
        </div>
        <p className="features-intro">Conoce las herramientas que pueden formar parte de una solución adaptada a tu comercio.</p>

        <div className="software-features-grid">
          {software.features.map((feature) => (
            <article className="software-feature" key={feature.title}>
              <span className="software-feature-icon"><i className={`bi ${feature.icon}`} aria-hidden="true" /></span>
              <div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
                {feature.planned && <span className="planned-label">Disponibilidad por confirmar</span>}
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
