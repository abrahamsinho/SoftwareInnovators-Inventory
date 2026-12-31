import { useEffect, useState } from 'react';
import { usersApi } from '../../services/api.js';
import '../../styles/admin.css';

export default function AdminUsersPage({ currentUser }) {
  const [users, setUsers] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadUsers() {
    setLoading(true);
    try {
      const response = await usersApi.list(search);
      setUsers(response.data.users || []);
      setError('');
    } catch (requestError) {
      setError(requestError.message || 'No se pudieron cargar los usuarios.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadUsers(); }, [search]);

  async function updateUser(id, details) {
    setError('');
    try {
      const response = await usersApi.update(id, details);
      setUsers((current) => current.map((item) => item.id === id ? response.data.user : item));
    } catch (requestError) {
      setError(requestError.message || 'No se pudo actualizar el usuario.');
    }
  }

  return (
    <section className="admin-section">
      <header className="admin-section-heading">
        <div><h2>Usuarios registrados</h2><p>Busca cuentas y administra su acceso a la plataforma.</p></div>
      </header>
      {error && <div className="admin-error" role="alert"><i className="bi bi-exclamation-circle" aria-hidden="true" /> {error}</div>}
      <form className="admin-search" onSubmit={(event) => { event.preventDefault(); setSearch(searchInput.trim()); }}>
        <i className="bi bi-search" aria-hidden="true" />
        <label className="visually-hidden" htmlFor="admin-user-search">Buscar por nombre o correo</label>
        <input id="admin-user-search" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Buscar por nombre o correo..." />
        <button type="submit">Buscar</button>
      </form>
      <div className="admin-users-table-wrap">
        {loading ? <div className="admin-empty">Cargando usuarios...</div> : users.length === 0 ? <div className="admin-empty">No se encontraron usuarios.</div> : (
          <table className="admin-users-table">
            <thead><tr><th>Usuario</th><th>Rol</th><th>Estado</th><th>Registro</th><th>Acciones</th></tr></thead>
            <tbody>
              {users.map((item) => {
                const isSelf = item.id === currentUser.id || item.id === currentUser._id;
                return (
                  <tr key={item.id}>
                    <td><strong>{item.name}</strong><small>{item.email}</small></td>
                    <td><span className={`admin-role-badge${item.role === 'admin' ? ' admin-role-badge-admin' : ''}`}>{item.role === 'admin' ? 'Administrador' : 'Usuario'}</span></td>
                    <td><span className={`admin-active-state${item.is_active ? '' : ' admin-inactive'}`}><i />{item.is_active ? 'Activo' : 'Inactivo'}</span></td>
                    <td>{new Intl.DateTimeFormat('es', { dateStyle: 'medium' }).format(new Date(item.created_at))}</td>
                    <td className="admin-user-actions">
                      <button type="button" disabled={isSelf} onClick={() => updateUser(item.id, { role: item.role === 'admin' ? 'user' : 'admin' })}>
                        {item.role === 'admin' ? 'Quitar admin' : 'Hacer admin'}
                      </button>
                      <button type="button" className={item.is_active ? 'admin-disable-button' : ''} disabled={isSelf} onClick={() => updateUser(item.id, { isActive: !item.is_active })}>
                        {item.is_active ? 'Desactivar' : 'Activar'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
