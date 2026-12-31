import { Link } from 'react-router-dom';
import { softwareCatalog } from './softwareCatalog.js';
import '../../styles/landingPlaceholder.css';

const featuredSoftware = softwareCatalog[0];

const benefits = [
  {
    icon: 'bi-grid-1x2',
    title: 'Soluciones para tareas reales',
    description: 'Herramientas pensadas para ayudar a organizar las actividades cotidianas de un negocio.'
  },
  {
    icon: 'bi-window-stack',
    title: 'Conoce cada software',
    description: 'Consulta sus funciones, requisitos, capturas de pantalla y detalles de entrega.'
  },
  {
    icon: 'bi-chat-square-text',
    title: 'Cotiza sin compromiso',
    description: 'Cuéntanos qué necesitas y uno de nuestros desarrolladores se pondrá en contacto.'
  }
];

export default function HomePage() {
  return (
    <main className="landing-page">
      <section className="landing-hero" aria-labelledby="landing-title">
        <div className="landing-hero-copy">
          <p className="page-eyebrow">
            <i className="bi bi-stars" aria-hidden="true" />
            SOFTWARE PARA NEGOCIOS
          </p>
          <h1 id="landing-title">
            Tecnología práctica para que tu negocio <span>avance con orden.</span>
          </h1>
          <p className="landing-hero-description">
            Explora software de escritorio creado para simplificar tareas diarias.
            Conoce cada solución y encuentra la que mejor se adapta a tu negocio.
          </p>
          <div className="landing-hero-actions">
            <Link className="landing-primary-action" to="/softwares">
              Explorar soluciones
              <i className="bi bi-arrow-right" aria-hidden="true" />
            </Link>
            <Link className="landing-secondary-action" to="/quienes-somos">
              Conoce quiénes somos
              <i className="bi bi-arrow-up-right" aria-hidden="true" />
            </Link>
          </div>
          <div className="landing-hero-highlights" aria-label="Características de las soluciones">
            <span><i className="bi bi-pc-display" aria-hidden="true" /> Para PC</span>
            <span><i className="bi bi-database-check" aria-hidden="true" /> Datos locales</span>
          </div>
        </div>

        <div className="landing-hero-visual">
          <div className="landing-preview-window">
            <div className="landing-preview-heading">
              <span className="landing-preview-mark"><i className="bi bi-window" aria-hidden="true" /></span>
              <span>
                <strong>Vista previa</strong>
                <small>{featuredSoftware.name}</small>
              </span>
              <i className="bi bi-three-dots" aria-hidden="true" />
            </div>
            <img
              src={featuredSoftware.preview}
              alt={`Pantalla principal de ${featuredSoftware.name}`}
            />
          </div>
          <div className="landing-preview-note">
            <span className="landing-preview-note-icon"><i className="bi bi-database-check" aria-hidden="true" /></span>
            <span>
              <strong>Una base de datos propia</strong>
              <small>Independiente para cada instalación</small>
            </span>
          </div>
          <span className="landing-visual-orbit landing-visual-orbit-one" aria-hidden="true" />
          <span className="landing-visual-orbit landing-visual-orbit-two" aria-hidden="true" />
        </div>
      </section>

      <section className="landing-discover" aria-labelledby="landing-discover-title">
        <div className="landing-section-heading">
          <p className="page-eyebrow">SOFTWARE INNOVATORS INVENTORY</p>
          <h2 id="landing-discover-title">Un lugar para conocer soluciones y elegir con confianza</h2>
          <p>
            Revisa qué hace cada software, mira cómo funciona y solicita una cotización
            cuando quieras dar el siguiente paso.
          </p>
        </div>
        <div className="landing-benefits">
          {benefits.map((benefit) => (
            <article className="landing-benefit-card" key={benefit.title}>
              <span className="landing-benefit-icon">
                <i className={`bi ${benefit.icon}`} aria-hidden="true" />
              </span>
              <h3>{benefit.title}</h3>
              <p>{benefit.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-bottom-cta" aria-label="Conoce nuestras soluciones">
        <span className="landing-bottom-cta-icon"><i className="bi bi-compass" aria-hidden="true" /></span>
        <div>
          <p className="page-eyebrow">DA EL SIGUIENTE PASO</p>
          <h2>Encuentra una herramienta para tu negocio.</h2>
        </div>
        <Link to="/softwares">
          Ver soluciones
          <i className="bi bi-arrow-right" aria-hidden="true" />
        </Link>
      </section>
    </main>
  );
}
