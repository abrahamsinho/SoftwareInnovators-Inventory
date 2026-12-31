import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import QuoteWizard from '../../components/QuoteWizard.jsx';
import { getSoftwareBySlug } from './softwareCatalog.js';
import '../../styles/software.css';

export default function DetalleSoftware({ user }) {
  const { slug } = useParams();
  const software = getSoftwareBySlug(slug);
  const [selectedImage, setSelectedImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const lightboxTriggerRef = useRef(null);
  const lightboxCloseButtonRef = useRef(null);
  const lightboxImageWrapRef = useRef(null);
  const lightboxPanStartRef = useRef(null);
  const galleryLength = software?.gallery.length ?? 0;

  useLayoutEffect(() => {
    const imageWrap = lightboxImageWrapRef.current;
    if (!lightboxOpen || !lightboxZoomed || !imageWrap) return;
    imageWrap.scrollLeft = (imageWrap.scrollWidth - imageWrap.clientWidth) / 2;
    imageWrap.scrollTop = 0;

    const image = imageWrap.querySelector('img');
    if (!image) return;
    const area = imageWrap.getBoundingClientRect();
    const imageBounds = image.getBoundingClientRect();
    const centerX = area.left + imageWrap.clientLeft + imageWrap.clientWidth / 2;
    const centerY = area.top + imageWrap.clientTop + imageWrap.clientHeight / 2;
    imageWrap.scrollLeft += imageBounds.left + imageBounds.width / 2 - centerX;
    imageWrap.scrollTop += imageBounds.top + imageBounds.height / 2 - centerY;
  }, [lightboxOpen, lightboxZoomed, selectedImage]);

  useEffect(() => {
    if (!lightboxOpen || !galleryLength) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event) {
      if (event.key === 'Escape') setLightboxOpen(false);
      if (event.key === 'ArrowLeft') {
        setLightboxZoomed(false);
        setSelectedImage((index) => (index - 1 + galleryLength) % galleryLength);
      }
      if (event.key === 'ArrowRight') {
        setLightboxZoomed(false);
        setSelectedImage((index) => (index + 1) % galleryLength);
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    lightboxCloseButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      lightboxTriggerRef.current?.focus();
    };
  }, [galleryLength, lightboxOpen]);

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
  const startImagePan = (event) => {
    if (!lightboxZoomed || event.pointerType === 'touch' || event.button !== 0) return;
    lightboxPanStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      left: event.currentTarget.scrollLeft,
      top: event.currentTarget.scrollTop
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const moveImagePan = (event) => {
    const start = lightboxPanStartRef.current;
    if (!start) return;
    event.currentTarget.scrollLeft = start.left - (event.clientX - start.x);
    event.currentTarget.scrollTop = start.top - (event.clientY - start.y);
  };
  const stopImagePan = () => {
    lightboxPanStartRef.current = null;
  };
  const handleImagePanKeyDown = (event) => {
    const scrollBy = event.key === 'ArrowLeft' ? -72 : event.key === 'ArrowRight' ? 72 : 0;
    if (!scrollBy) return;
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.scrollBy({ left: scrollBy, behavior: 'smooth' });
  };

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
            <button
              aria-label={`Ampliar imagen: ${screenshot.label}`}
              className="gallery-image-button"
              onClick={() => {
                setLightboxZoomed(false);
                setLightboxOpen(true);
              }}
              ref={lightboxTriggerRef}
              type="button"
            >
              <img src={screenshot.src} alt={`${software.name}: ${screenshot.label}`} />
              <span className="gallery-zoom-indicator" aria-hidden="true">
                <i className="bi bi-zoom-in" />
              </span>
            </button>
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
          <button className="software-quote-button" type="button" onClick={() => setQuoteOpen(true)}>
            <i className="bi bi-receipt" aria-hidden="true" /> COTIZAR AHORA
          </button>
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
      <section className="software-requirements-section" aria-labelledby="software-requirements-title">
        <div className="software-section-heading">
          <div>
            <p className="page-eyebrow">FÁCIL DE PONER EN MARCHA</p>
            <h2 id="software-requirements-title">Requisitos mínimos</h2>
          </div>
          <span className="requirements-badge"><i className="bi bi-check2-circle" aria-hidden="true" /> Equipo básico</span>
        </div>
        <p className="requirements-intro">Al ser una aplicación instalable con base de datos local, puede utilizarse en un PC de uso cotidiano sin hardware especializado.</p>
        <div className="software-requirements-grid">
          {software.requirements.map((requirement) => (
            <article className="software-requirement" key={requirement.label}>
              <span><i className={`bi ${requirement.icon}`} aria-hidden="true" /></span>
              <div><h3>{requirement.label}</h3><p>{requirement.value}</p></div>
            </article>
          ))}
        </div>
        <p className="requirements-note"><i className="bi bi-info-circle" aria-hidden="true" /> {software.requirementsNote}</p>
      </section>
      <section className="software-delivery-section" aria-labelledby="software-delivery-title">
        <div className="software-section-heading">
          <div>
            <p className="page-eyebrow">LISTO PARA INSTALAR</p>
            <h2 id="software-delivery-title">¿Qué recibirás?</h2>
          </div>
        </div>
        <p className="delivery-intro">La entrega se prepara para cada cliente e incluye los materiales necesarios para instalar su versión.</p>
        <div className="software-delivery-grid">
          {software.delivery.map((item) => (
            <article className="software-delivery-item" key={item.title}>
              <span><i className={`bi ${item.icon}`} aria-hidden="true" /></span>
              <div><h3>{item.title}</h3><p>{item.description}</p></div>
            </article>
          ))}
        </div>
      </section>
      {lightboxOpen && (
        <div
          className="gallery-lightbox-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setLightboxOpen(false);
          }}
        >
          <section
            aria-label={`${software.name}: ${screenshot.label}`}
            aria-modal="true"
            className="gallery-lightbox"
            role="dialog"
          >
            <button
              aria-label="Cerrar imagen ampliada"
              className="gallery-lightbox-close"
              onClick={() => setLightboxOpen(false)}
              ref={lightboxCloseButtonRef}
              type="button"
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
            <button
              aria-label="Ver imagen anterior"
              className="gallery-lightbox-arrow gallery-lightbox-previous"
              onClick={() => {
                setLightboxZoomed(false);
                previousImage();
              }}
              type="button"
            >
              <i className="bi bi-chevron-left" aria-hidden="true" />
            </button>
            <div
              aria-label="Imagen ampliada; desliza o arrastra para recorrerla"
              className={`gallery-lightbox-image-wrap${lightboxZoomed ? ' gallery-lightbox-image-zoomed' : ''}`}
              onKeyDown={handleImagePanKeyDown}
              onPointerCancel={stopImagePan}
              onPointerDown={startImagePan}
              onPointerMove={moveImagePan}
              onPointerUp={stopImagePan}
              ref={lightboxImageWrapRef}
              tabIndex={lightboxZoomed ? 0 : -1}
            >
              <div className="gallery-lightbox-image-content">
                <img draggable={false} src={screenshot.src} alt={`${software.name}: ${screenshot.label}`} />
              </div>
            </div>
            <button
              aria-label="Ver imagen siguiente"
              className="gallery-lightbox-arrow gallery-lightbox-next"
              onClick={() => {
                setLightboxZoomed(false);
                nextImage();
              }}
              type="button"
            >
              <i className="bi bi-chevron-right" aria-hidden="true" />
            </button>
            <button
              aria-label={lightboxZoomed ? 'Reducir imagen' : 'Ampliar imagen'}
              className="gallery-lightbox-zoom"
              onClick={() => setLightboxZoomed((zoomed) => !zoomed)}
              type="button"
            >
              <i className={`bi ${lightboxZoomed ? 'bi-zoom-out' : 'bi-zoom-in'}`} aria-hidden="true" />
            </button>
            <footer className="gallery-lightbox-footer">
              <span>{screenshot.label}</span>
              <span>{String(selectedImage + 1).padStart(2, '0')} / {String(software.gallery.length).padStart(2, '0')}</span>
            </footer>
          </section>
        </div>
      )}
      {quoteOpen && <QuoteWizard user={user} software={software} onClose={() => setQuoteOpen(false)} />}
    </main>
  );
}
