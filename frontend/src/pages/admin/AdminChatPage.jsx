import { useCallback, useEffect, useState } from 'react';
import { supportChatApi } from '../../services/api.js';
import '../../styles/chat.css';

function shortTime(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat('es', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value));
}

export default function AdminChatPage({ user }) {
  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const loadConversations = useCallback(async () => {
    try {
      const response = await supportChatApi.conversations();
      const rows = response.data.conversations || [];
      setConversations(rows);
      setSelectedId((current) => current || rows[0]?.id || '');
      setError('');
    } catch (requestError) {
      setError(requestError.message || 'No se pudieron cargar las conversaciones.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadSelected = useCallback(async () => {
    if (!selectedId) {
      setConversation(null);
      setMessages([]);
      return;
    }
    try {
      const response = await supportChatApi.conversation(selectedId);
      setConversation(response.data.conversation);
      setMessages(response.data.messages || []);
      setError('');
    } catch (requestError) {
      setError(requestError.message || 'No se pudo cargar esta conversación.');
    }
  }, [selectedId]);

  useEffect(() => {
    loadConversations();
    const timer = window.setInterval(loadConversations, 7000);
    return () => window.clearInterval(timer);
  }, [loadConversations]);

  useEffect(() => {
    loadSelected();
    if (!selectedId) return undefined;
    const timer = window.setInterval(loadSelected, 5000);
    return () => window.clearInterval(timer);
  }, [loadSelected, selectedId]);

  async function sendReply(event) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || !selectedId || sending) return;
    setSending(true);
    setError('');
    try {
      await supportChatApi.sendAdmin(selectedId, message);
      setDraft('');
      await Promise.all([loadSelected(), loadConversations()]);
    } catch (requestError) {
      setError(requestError.message || 'No se pudo enviar la respuesta.');
    } finally {
      setSending(false);
    }
  }

  async function toggleStatus() {
    if (!conversation) return;
    const status = conversation.status === 'open' ? 'closed' : 'open';
    setError('');
    try {
      const response = await supportChatApi.updateConversation(conversation.id, status);
      setConversation(response.data.conversation);
      await loadConversations();
    } catch (requestError) {
      setError(requestError.message || 'No se pudo actualizar el estado.');
    }
  }

  return (
    <section className="admin-section">
      <header className="admin-section-heading">
        <div><h2>Mensajes de clientes</h2><p>Responde y da seguimiento a las conversaciones de soporte.</p></div>
        <span className="admin-count">{conversations.length} conversaciones</span>
      </header>
      {error && <div className="admin-error" role="alert"><i className="bi bi-exclamation-circle" aria-hidden="true" /> {error}</div>}
      <div className="admin-chat-layout">
        <aside className="admin-conversation-list" aria-label="Lista de conversaciones">
          {loading && conversations.length === 0 ? (
            <p className="admin-empty">Cargando conversaciones...</p>
          ) : conversations.length === 0 ? (
            <p className="admin-empty">Aún no hay conversaciones de clientes.</p>
          ) : conversations.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`admin-conversation${item.id === selectedId ? ' admin-conversation-selected' : ''}`}
              onClick={() => setSelectedId(item.id)}
            >
              <span className="admin-conversation-avatar">{item.user_name?.trim()?.[0]?.toUpperCase() || 'U'}</span>
              <span className="admin-conversation-copy">
                <strong>{item.user_name}</strong>
                <small>{item.last_message || 'Sin mensajes'}</small>
                <small className="admin-conversation-time">{shortTime(item.last_message_at)}</small>
              </span>
              {Number(item.unread_count) > 0 && <span className="admin-unread">{item.unread_count}</span>}
            </button>
          ))}
        </aside>

        <div className="admin-chat-thread">
          {conversation ? (
            <>
              <header className="admin-thread-header">
                <span className="admin-conversation-avatar">{conversation.user_name?.trim()?.[0]?.toUpperCase() || 'U'}</span>
                <span><strong>{conversation.user_name}</strong><small>{conversation.user_email}</small></span>
                <button type="button" className={`admin-status-button ${conversation.status}`} onClick={toggleStatus}>
                  <i className={`bi ${conversation.status === 'open' ? 'bi-check2-circle' : 'bi-arrow-counterclockwise'}`} aria-hidden="true" />
                  {conversation.status === 'open' ? 'Cerrar conversación' : 'Reabrir'}
                </button>
              </header>
              <div className="support-chat-messages admin-thread-messages" aria-live="polite">
                {messages.map((message) => {
                  const mine = message.sender_id === user.id || message.sender_id === user._id;
                  return (
                    <article className={`support-chat-message${mine ? ' support-chat-message-mine' : ''}`} key={message.id}>
                      {!mine && <span className="support-chat-message-avatar">{conversation.user_name?.[0]?.toUpperCase() || 'U'}</span>}
                      <div className="support-chat-bubble">
                        {!mine && <span>{message.sender_name || conversation.user_name}</span>}
                        <p>{message.body}</p><time dateTime={message.created_at}>{shortTime(message.created_at)}</time>
                      </div>
                    </article>
                  );
                })}
              </div>
              {conversation.status === 'closed' ? (
                <div className="admin-closed-note">Conversación cerrada. Reábrela para responder.</div>
              ) : (
                <form className="support-chat-composer" onSubmit={sendReply}>
                  <label className="visually-hidden" htmlFor="admin-reply">Escribe una respuesta</label>
                  <textarea id="admin-reply" rows={2} maxLength={4000} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Escribe una respuesta..." disabled={sending} />
                  <button type="submit" aria-label="Enviar respuesta" disabled={sending || !draft.trim()}>
                    <i className={`bi ${sending ? 'bi-hourglass-split' : 'bi-send-fill'}`} aria-hidden="true" />
                  </button>
                </form>
              )}
            </>
          ) : <div className="admin-empty admin-thread-empty">Selecciona una conversación para ver los mensajes.</div>}
        </div>
      </div>
    </section>
  );
}
