import { Link } from 'react-router-dom';
import { softwareCatalog } from './softwareCatalog.js';
import '../../styles/software.css';

export default function Softwares() {
  return (
    <main className="content-page software-catalog-page">
      <header className="software-catalog-heading">
        <div>
          <p className="page-eyebrow">CATÁLOGO DE SOFTWARE</p>
          <h1>Soluciones para hacer crecer tu negocio</h1>
          <p>
            Explora las herramientas que estamos desarrollando para simplificar la gestión diaria.
          </p>
        </div>
        <div className="catalog-count" aria-label={`${softwareCatalog.length} software disponible`}>
          <strong>{String(softwareCatalog.length).padStart(2, '0')}</strong>
          <span>software<br />disponible</span>
        </div>
      </header>

      <section className="software-card-grid" aria-label="Software disponible">
        {softwareCatalog.map((software) => (
          <Link
            className="software-card"
            key={software.slug}
            to={`/softwares/${software.slug}`}
          >
            <div className="software-card-preview">
              <img src={software.preview} alt={`Vista previa de ${software.name}`} />
              <span className="software-status"><span />{software.status}</span>
              <span className="software-card-open" aria-hidden="true">
                <i className="bi bi-arrow-up-right" />
              </span>
            </div>

            <div className="software-card-content">
              <span className="software-category">{software.category}</span>
              <h2>{software.name}</h2>
              <p>{software.summary}</p>
              <div className="software-card-tags">
                <span>Productos</span>
                <span>Inventario</span>
                <span>Ventas</span>
              </div>
              <div className="software-card-footer">
                <span><i className="bi bi-shop" aria-hidden="true" /> Tiendas y comercios</span>
                <strong>Ver detalles <i className="bi bi-arrow-right" aria-hidden="true" /></strong>
              </div>
            </div>
          </Link>
        ))}
      </section>

      <div className="catalog-note">
        <i className="bi bi-info-circle" aria-hidden="true" />
        <p>Este catálogo se irá ampliando a medida que publiquemos nuevos softwares.</p>
      </div>
    </main>
  );
}
