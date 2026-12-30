import { Link } from 'react-router-dom';

export default function PlaceholderPage({ section }) {
  return (
    <main className="content-page placeholder-page">
      <div className="placeholder-icon"><i className="bi bi-stars" aria-hidden="true" /></div>
      <p className="page-eyebrow">SOFTWARE INNOVATORS INVENTORY</p>
      <h1>{section}</h1>
      <p>Esta sección estará disponible en una próxima etapa. Por ahora, puedes iniciar sesión o crear tu cuenta.</p>
      <Link className="placeholder-link" to="/login">Ir a inicio de sesión <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
    </main>
  );
}
