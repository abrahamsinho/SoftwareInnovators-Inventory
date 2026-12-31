import { useEffect, useState } from 'react';
import { requestsApi } from '../../services/api.js';
import '../../styles/admin.css';

const statuses = ['pending', 'contacted', 'in_progress', 'accepted', 'rejected', 'closed'];
const labels = { pending: 'Pendiente', contacted: 'Contactado', in_progress: 'En proceso', accepted: 'Aceptada', rejected: 'Rechazada', closed: 'Cerrada' };

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadRequests() {
    try {
      const response = await requestsApi.list();
      setRequests(response.data.requests || []);
      setError('');
    } catch (requestError) {
      setError(requestError.message || 'No se pudieron cargar las solicitudes.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadRequests(); }, []);

  async function updateRequest(id, details) {
    setError('');
    try {
      const response = await requestsApi.update(id, details);
      setRequests((current) => current.map((item) => item.id === id ? response.data.request : item));
    } catch (requestError) {
      setError(requestError.message || 'No se pudo actualizar la solicitud.');
    }
  }

  return (
    <section className="admin-section">
      <header className="admin-section-heading">
        <div><h2>Solicitudes de software</h2><p>Consulta las necesidades de los clientes y actualiza su seguimiento.</p></div>
        <span className="admin-count">{requests.length} solicitudes</span>
      </header>
      {error && <div className="admin-error" role="alert"><i className="bi bi-exclamation-circle" aria-hidden="true" /> {error}</div>}
      {loading ? <div className="admin-empty admin-card">Cargando solicitudes...</div> : requests.length === 0 ? (
        <div className="admin-empty admin-card"><i className="bi bi-inbox" aria-hidden="true" /><strong>No hay solicitudes todavía</strong><span>Cuando un cliente envíe una solicitud aparecerá aquí.</span></div>
      ) : (
        <div className="admin-request-list">
          {requests.map((item) => (
            <article className="admin-request-card" key={item.id}>
              <div className="admin-request-title">
                <div><h3>{item.company || item.name}</h3><p>{item.name}{item.company ? ` · ${item.company}` : ''}</p></div>
                <select aria-label={`Estado de la solicitud de ${item.name}`} value={item.status} onChange={(event) => updateRequest(item.id, { status: event.target.value })}>
                  {statuses.map((status) => <option value={status} key={status}>{labels[status]}</option>)}
                </select>
              </div>
              <p className="admin-request-details">{item.details}</p>
              <div className="admin-request-meta">
                <a href={`mailto:${item.email}`}><i className="bi bi-envelope" aria-hidden="true" />{item.email}</a>
                {item.phone && <a href={`tel:${item.phone}`}><i className="bi bi-telephone" aria-hidden="true" />{item.phone}</a>}
                {item.budget && <span><i className="bi bi-wallet2" aria-hidden="true" />{item.budget}</span>}
                <time dateTime={item.created_at}>{new Intl.DateTimeFormat('es', { dateStyle: 'medium' }).format(new Date(item.created_at))}</time>
              </div>
              <label className="admin-notes-label">
                Notas internas
                <textarea
                  rows={2}
                  maxLength={5000}
                  defaultValue={item.admin_notes || ''}
                  placeholder="Añade notas para el equipo..."
                  onBlur={(event) => {
                    if (event.target.value !== (item.admin_notes || '')) updateRequest(item.id, { adminNotes: event.target.value });
                  }}
                />
              </label>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
