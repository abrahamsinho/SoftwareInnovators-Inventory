import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { supportChatApi } from '../../services/api.js';
import '../../styles/chat.css';

function formatTime(value) {
  return new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit' }).format(new Date(value));
}

export default function ChatPage({ user }) {
  const location = useLocation();
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    if (!user || user.role === 'admin') return undefined;
    let active = true;

    async function loadMessages() {
      try {
        const response = await supportChatApi.mine();
        if (!active) return;
        setConversation(response.data.conversation);
        setMessages(response.data.messages || []);
        setError('');
      } catch (requestError) {
        if (active) setError(requestError.message || 'No se pudieron cargar tus mensajes.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadMessages();
    const timer = window.setInterval(loadMessages, 5000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [user]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages]);

  async function sendMessage(event) {
    event.preventDefault();
    const message = draft.trim();
    if (!message || sending) return;
    setSending(true);
    setError('');
    try {
      const response = await supportChatApi.sendMine(message);
      setConversation(response.data.conversation);
      setDraft('');
      const updated = await supportChatApi.mine();
      setMessages(updated.data.messages || []);
    } catch (requestError) {
      setError(requestError.message || 'No se pudo enviar el mensaje.');
    } finally {
      setSending(false);
    }
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  if (user.role === 'admin') return <Navigate to="/admin/chat" replace />;

  return (
    <main className="content-page support-chat-page">
      <header className="page-heading support-chat-page-heading">
        <p className="page-eyebrow">ATENCIÓN PERSONALIZADA</p>
        <h1>Chat con nuestro equipo</h1>
        <p>Cuéntanos qué necesitas. Te responderemos por aquí.</p>
      </header>

      <section className="support-chat-window" aria-label="Chat con el equipo de Software Innovators">
        <header className="support-chat-header">
          <span className="support-chat-avatar"><i className="bi bi-headset" aria-hidden="true" /></span>
          <span className="support-chat-header-copy">
            <strong>Equipo Software Innovators</strong>
            <small><span /> Estamos para ayudarte</small>
          </span>
          <span className="support-chat-secure"><i className="bi bi-lock" aria-hidden="true" /> Privado</span>
        </header>

        <div className="support-chat-messages" aria-live="polite">
          {loading ? (
            <div className="support-chat-empty"><span className="support-chat-spinner" /> Cargando conversación...</div>
          ) : messages.length === 0 ? (
            <div className="support-chat-welcome">
              <span><i className="bi bi-chat-heart" aria-hidden="true" /></span>
              <strong>¡Hola, {user.name}!</strong>
              <p>Escribe tu consulta sobre nuestros softwares, personalizaciones o solicitudes de desarrollo.</p>
            </div>
          ) : messages.map((message) => {
            const mine = message.sender_id === user.id || message.sender_id === user._id;
            return (
              <article className={`support-chat-message${mine ? ' support-chat-message-mine' : ''}`} key={message.id}>
                {!mine && <span className="support-chat-message-avatar"><i className="bi bi-headset" aria-hidden="true" /></span>}
                <div className="support-chat-bubble">
                  {!mine && <span>{message.sender_name || 'Equipo Software Innovators'}</span>}
                  <p>{message.body}</p>
                  <time dateTime={message.created_at}>{formatTime(message.created_at)}</time>
                </div>
              </article>
            );
          })}
          <div ref={endRef} />
        </div>

        {error && <div className="support-chat-error" role="alert"><i className="bi bi-exclamation-circle" aria-hidden="true" /> {error}</div>}
        <form className="support-chat-composer" onSubmit={sendMessage}>
          <label className="visually-hidden" htmlFor="support-chat-message">Escribe tu mensaje</label>
          <textarea
            id="support-chat-message"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={4000}
            placeholder="Escribe un mensaje..."
            rows={2}
            disabled={loading || sending}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                event.currentTarget.form.requestSubmit();
              }
            }}
          />
          <button type="submit" aria-label="Enviar mensaje" disabled={loading || sending || !draft.trim()}>
            <i className={`bi ${sending ? 'bi-hourglass-split' : 'bi-send-fill'}`} aria-hidden="true" />
          </button>
        </form>
        <footer className="support-chat-footer">
          <span><i className="bi bi-shield-check" aria-hidden="true" /> Mensajes privados entre tú y nuestro equipo</span>
          {conversation?.status === 'closed' && <Link to="/softwares">Explorar softwares</Link>}
        </footer>
      </section>
    </main>
  );
}
