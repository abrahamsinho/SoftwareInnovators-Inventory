import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { aiApi, prototypesApi, requestsApi } from '../services/api.js';
import { getSoftwareBySlug } from './softwareCatalog.js';
import './prototipado.css';

const palettes = [
  {
    name: 'Violeta nocturno',
    colors: [
      { name: 'Violeta', hex: '#7046B8' },
      { name: 'Grafito', hex: '#282531' },
      { name: 'Lavanda', hex: '#E9DFF7' }
    ]
  },
  {
    name: 'Brisa del océano',
    colors: [
      { name: 'Azul océano', hex: '#287A9B' },
      { name: 'Azul profundo', hex: '#18364F' },
      { name: 'Hielo', hex: '#E6F2F4' }
    ]
  },
  {
    name: 'Bosque sereno',
    colors: [
      { name: 'Verde salvia', hex: '#6E9277' },
      { name: 'Pino', hex: '#29483A' },
      { name: 'Marfil', hex: '#F3F0E5' }
    ]
  },
  {
    name: 'Tierra cálida',
    colors: [
      { name: 'Terracota', hex: '#C66B4D' },
      { name: 'Cacao', hex: '#533B32' },
      { name: 'Arena', hex: '#F1E1CB' }
    ]
  },
  {
    name: 'Coral suave',
    colors: [
      { name: 'Coral', hex: '#D85D78' },
      { name: 'Ciruela', hex: '#643B5C' },
      { name: 'Crema', hex: '#FFF1E8' }
    ]
  }
];

const extraFeatures = [
  { name: 'Alertas de stock bajo', description: 'Notificaciones visuales para productos que necesitan reposición.' },
  { name: 'Proveedores y compras', description: 'Registro de proveedores, órdenes y costos de compra.' },
  { name: 'Múltiples sucursales', description: 'Consulta y comparación del inventario de varias sedes.' },
  { name: 'Códigos de barras', description: 'Búsqueda y registro de productos mediante códigos de barras.' },
  { name: 'Control de vencimientos', description: 'Seguimiento de lotes y productos próximos a vencer.' },
  { name: 'Roles y permisos', description: 'Acceso diferenciado para administradores, cajeros y empleados.' },
  { name: 'Ganancias y márgenes', description: 'Resumen de costos, márgenes y rentabilidad de las ventas.' },
  { name: 'Exportar reportes', description: 'Opciones para preparar y descargar reportes del negocio.' }
];

function referenceContext(software) {
  const features = software.features.map((feature) => (
    `- ${feature.title}${feature.planned ? ' (planificada)' : ''}: ${feature.description}`
  ));

  return [
    `Software de referencia: ${software.name}.`,
    `Resumen: ${software.summary}`,
    `Descripción: ${software.description}`,
    `Público: ${software.audience}`,
    `Enfoque: ${software.adaptability}`,
    `Referencia visual inicial: ${software.designReference}`,
    `Funciones contempladas:\n${features.join('\n')}`
  ].join('\n');
}

function extractPrototypeHtml(answer) {
  const htmlFence = answer.match(/```(?:html|htm)\s*([\s\S]*?)```/i);
  const cssFence = answer.match(/```css\s*([\s\S]*?)```/i);
  const genericFence = answer.match(/```\s*([\s\S]*?)```/);
  const documentMatch = answer.match(/(?:<!doctype html|<html\b)[\s\S]*?(?:<\/html\s*>|$)/i);
  let html = htmlFence?.[1] || documentMatch?.[0] || '';

  if (!html && genericFence?.[1] && /<(?:!doctype|html|head|body)\b/i.test(genericFence[1])) {
    html = genericFence[1];
  }
  if (!html) return null;

  if (cssFence && !/<style\b/i.test(html)) {
    const styles = `<style>\n${cssFence[1]}\n</style>`;
    html = /<\/head\s*>/i.test(html)
      ? html.replace(/<\/head\s*>/i, `${styles}</head>`)
      : `<head>${styles}</head>${html}`;
  }
  return html.trim();
}

function previewDocument(html) {
  const policy = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data: https:; style-src \'unsafe-inline\' https:; font-src data: https:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'">';
  if (/<html\b/i.test(html)) {
    if (/<head\b[^>]*>/i.test(html)) {
      return html.replace(/<head\b[^>]*>/i, (head) => `${head}${policy}`);
    }
    return html.replace(/<html\b[^>]*>/i, (root) => `${root}<head>${policy}</head>`);
  }
  return `<!doctype html><html><head><meta charset="utf-8">${policy}</head><body>${html}</body></html>`;
}

function messageText(answer) {
  const explanation = answer
    .replace(/```(?:html|htm|css)?[\s\S]*?```/gi, '')
    .trim();
  return explanation || 'Actualicé el diseño. Puedes revisar el resultado en la vista previa.';
}

function transcriptForRequest(software, messages) {
  const turns = messages.slice(-24).map((message) => {
    const speaker = message.role === 'assistant' ? 'Asistente IA' : 'Usuario';
    return `${speaker}:\n${message.content}`;
  });
  const omitted = messages.length > 24 ? '[Se incluyen los 24 mensajes más recientes.]\n\n' : '';
  const transcript = [
    `Software solicitado: ${software.name}`,
    `Referencia y funciones originales:\n${referenceContext(software)}`,
    `${omitted}${turns.join('\n\n')}`
  ].join('\n\n');
  return transcript.length > 50000
    ? `[Se adjunta la parte más reciente de la solicitud.]\n\n${transcript.slice(-50000)}`
    : transcript;
}

function appendToDraft(currentDraft, addition) {
  const current = currentDraft.trimEnd();
  return current ? `${current}\n\n${addition}` : addition;
}

export default function PrototipadoIA({ user }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const baseSlug = searchParams.get('base');
  const prototypeId = searchParams.get('prototype');
  const baseSoftware = getSoftwareBySlug(baseSlug);
  const [activePrototype, setActivePrototype] = useState(null);
  const [messages, setMessages] = useState([]);
  const [currentHtml, setCurrentHtml] = useState('');
  const [loadingConversation, setLoadingConversation] = useState(Boolean(prototypeId));
  const [sending, setSending] = useState(false);
  const [showPalettePicker, setShowPalettePicker] = useState(false);
  const [showFeaturePicker, setShowFeaturePicker] = useState(false);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showSource, setShowSource] = useState(false);
  const [previewMode, setPreviewMode] = useState('desktop');
  const [messageDraft, setMessageDraft] = useState('');
  const [requestDetails, setRequestDetails] = useState('');
  const [requestCompany, setRequestCompany] = useState('');
  const [requestPhone, setRequestPhone] = useState('');
  const [requestBudget, setRequestBudget] = useState('');
  const [requestSending, setRequestSending] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const [pageError, setPageError] = useState('');
  const [chatError, setChatError] = useState('');
  const [requestError, setRequestError] = useState('');
  const chatEndRef = useRef(null);
  const skipHydrationRef = useRef(null);

  useEffect(() => {
    if (!user || !baseSoftware || !prototypeId) {
      setLoadingConversation(false);
      return undefined;
    }
    if (skipHydrationRef.current === prototypeId) {
      skipHydrationRef.current = null;
      return undefined;
    }

    let active = true;
    setLoadingConversation(true);
    setPageError('');
    Promise.all([
      prototypesApi.get(prototypeId),
      aiApi.getConversation(prototypeId)
    ])
      .then(([prototypeResponse, conversationResponse]) => {
        if (!active) return;
        const prototype = prototypeResponse.data.prototype;
        setActivePrototype(prototype);
        setCurrentHtml(prototype.currentHtml || '');
        setMessages(conversationResponse.data.conversation?.messages || []);
      })
      .catch((error) => {
        if (active) setPageError(error.message || 'No se pudo recuperar esta conversación.');
      })
      .finally(() => {
        if (active) setLoadingConversation(false);
      });

    return () => {
      active = false;
    };
  }, [user, baseSoftware, prototypeId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, sending]);

  const activeType = useMemo(
    () => activePrototype?.systemType === 'store' ? 'Prototipo basado en software de comercio' : 'Prototipo personalizado',
    [activePrototype]
  );

  async function sendMessage(event) {
    event.preventDefault();
    const prompt = messageDraft.trim();
    if (!baseSoftware || !user || !prompt || sending || loadingConversation) return;

    const previousMessages = messages;
    const userMessage = { role: 'user', content: prompt, createdAt: new Date().toISOString() };
    const pendingMessages = [...previousMessages, userMessage];
    setMessages(pendingMessages);
    setMessageDraft('');
    setSending(true);
    setChatError('');

    try {
      let prototype = activePrototype;
      if (!prototype) {
        const created = await prototypesApi.create({
          name: `${baseSoftware.name} personalizado`,
          systemType: baseSoftware.systemType,
          description: referenceContext(baseSoftware)
        });
        prototype = created.data.prototype;
        setActivePrototype(prototype);
        skipHydrationRef.current = prototype.id;
        setSearchParams({ base: baseSoftware.slug, prototype: prototype.id }, { replace: true });
      }

      const request = { prototypeId: prototype.id, message: prompt };
      if (previousMessages.length === 0) request.context = referenceContext(baseSoftware);
      const response = await aiApi.chat(request);
      const answer = response.data.answer;
      const assistantMessage = { role: 'assistant', content: answer, createdAt: new Date().toISOString() };
      setMessages([...pendingMessages, assistantMessage]);
      const generatedHtml = extractPrototypeHtml(answer);
      if (generatedHtml) {
        setCurrentHtml(generatedHtml);
        try {
          const saved = await prototypesApi.saveHtml(prototype.id, {
            html: generatedHtml,
            instruction: prompt
          });
          setActivePrototype(saved.data.prototype);
        } catch (error) {
          setChatError(`La vista previa se generó, pero no se pudo guardar: ${error.message}`);
        }
      }
    } catch (error) {
      setMessages(previousMessages);
      setMessageDraft(prompt);
      setChatError(error.message || 'No se pudo obtener una respuesta de la IA.');
    } finally {
      setSending(false);
    }
  }

  function addPalette(palette) {
    const colors = palette.colors.map((color) => `${color.name} (${color.hex})`).join(', ');
    setMessageDraft((draft) => appendToDraft(draft, `Usa la paleta "${palette.name}": ${colors}.`));
    setShowPalettePicker(false);
    setShowFeaturePicker(false);
  }

  function addFeature(feature) {
    setMessageDraft((draft) => appendToDraft(draft, `Agrega esta función: ${feature.name}. ${feature.description}`));
    setShowFeaturePicker(false);
    setShowPalettePicker(false);
  }

  function openRequestForm() {
    if (!activePrototype) return;
    setRequestError('');
    setRequestSent(false);
    setRequestDetails(transcriptForRequest(baseSoftware, messages));
    setShowRequestForm(true);
  }

  async function submitRequest(event) {
    event.preventDefault();
    if (!activePrototype || requestSending) return;
    setRequestSending(true);
    setRequestError('');
    try {
      await requestsApi.create({
        prototypeId: activePrototype.id,
        name: user.name,
        email: user.email,
        phone: requestPhone.trim(),
        company: requestCompany.trim(),
        budget: requestBudget.trim(),
        details: requestDetails.trim()
      });
      setRequestSent(true);
    } catch (error) {
      setRequestError(error.message || 'No se pudo enviar la solicitud.');
    } finally {
      setRequestSending(false);
    }
  }

  if (!baseSoftware) {
    return (
      <main className="content-page prototyping-page">
        <section className="prototype-auth-card">
          <div className="prototype-auth-icon"><i className="bi bi-window-stack" aria-hidden="true" /></div>
          <p className="prototype-eyebrow">PERSONALIZA UN SOFTWARE</p>
          <h1>Elige un punto de partida</h1>
          <p>Abre un software del catálogo y desde su detalle podrás crear una versión a tu medida.</p>
          <Link to="/softwares" className="prototype-primary-button">Explorar softwares <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
        </section>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="content-page prototyping-page">
        <section className="prototype-auth-card">
          <div className="prototype-auth-icon"><i className="bi bi-stars" aria-hidden="true" /></div>
          <p className="prototype-eyebrow">PERSONALIZA {baseSoftware.name.toUpperCase()}</p>
          <h1>Diseña una versión para tu negocio</h1>
          <p>Inicia sesión para conversar con la IA, crear una vista previa y guardar tus cambios.</p>
          <div className="prototype-auth-actions">
            <Link to="/login" state={{ from: `${location.pathname}${location.search}` }} className="prototype-primary-button">Iniciar sesión <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
            <Link to="/registro" state={{ from: `${location.pathname}${location.search}` }} className="prototype-secondary-button">Crear una cuenta</Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className={`content-page prototyping-page prototype-chat-page${activePrototype ? ' prototyping-workspace-page' : ''}`}>
      <header className="prototype-workspace-header">
        <div className="prototype-workspace-title">
          <Link className="prototype-back-button" to={`/softwares/${baseSoftware.slug}`}>
            <i className="bi bi-arrow-left" aria-hidden="true" /> Volver a {baseSoftware.name}
          </Link>
          <div>
            <p className="prototype-eyebrow">{activeType || 'CHAT DE PERSONALIZACIÓN'}</p>
            <h1>{activePrototype?.name || `${baseSoftware.name} personalizado`}</h1>
          </div>
        </div>
        <button
          type="button"
          className="prototype-request-button"
          onClick={openRequestForm}
          disabled={!activePrototype || sending || loadingConversation}
          title={!activePrototype ? 'Envía un mensaje para iniciar tu prototipo' : undefined}
        >
          <i className="bi bi-send" aria-hidden="true" /> Solicitar desarrollo
        </button>
      </header>

      {pageError && <div className="prototype-alert" role="alert"><i className="bi bi-exclamation-circle" aria-hidden="true" /> {pageError}</div>}
      {chatError && <div className="prototype-alert" role="alert"><i className="bi bi-exclamation-circle" aria-hidden="true" /> {chatError}</div>}

      <section className="prototype-workspace" aria-label="Chat y vista previa del prototipo">
        <div className="prototype-chat-panel">
          <div className="prototype-panel-heading">
            <div className="prototype-ai-mark"><i className="bi bi-stars" aria-hidden="true" /></div>
            <div><h2>Asistente de diseño</h2><p>Personalicemos {baseSoftware.name}</p></div>
            <span className="prototype-online-dot" aria-label="Asistente disponible" />
          </div>

          <div className="prototype-chat-messages" aria-live="polite">
            {loadingConversation ? (
              <div className="prototype-chat-empty"><span className="prototype-spinner" /> Recuperando tu conversación...</div>
            ) : messages.length === 0 ? (
              <div className="prototype-welcome-message">
                <span className="prototype-message-star"><i className="bi bi-stars" aria-hidden="true" /></span>
                <strong>¿Qué te gustaría personalizar?</strong>
                <p>Cuéntame cómo imaginas tu software. Elige una paleta o agrega funciones desde los botones debajo.</p>
              </div>
            ) : messages.map((message, index) => {
              const isAssistant = message.role === 'assistant';
              const content = isAssistant ? messageText(message.content) : message.content;
              return (
                <article
                  className={`prototype-message${isAssistant ? ' prototype-message-assistant' : ' prototype-message-user'}`}
                  key={`${message.createdAt || 'message'}-${index}`}
                >
                  {isAssistant && <span className="prototype-message-avatar"><i className="bi bi-stars" aria-hidden="true" /></span>}
                  <div className="prototype-message-content">
                    <span className="prototype-message-label">{isAssistant ? 'Asistente IA' : 'Tú'}</span>
                    <p>{content}</p>
                    {isAssistant && message.content.includes('```') && (
                      <details className="prototype-code-details">
                        <summary>Ver código generado</summary>
                        <pre>{message.content}</pre>
                      </details>
                    )}
                  </div>
                </article>
              );
            })}
            {sending && <div className="prototype-thinking" role="status"><span className="prototype-spinner" /> Preparando tu diseño...</div>}
            <div ref={chatEndRef} />
          </div>

          <form className="prototype-composer" onSubmit={sendMessage}>
            <div className="prototype-picker-bar">
              <div className="prototype-picker prototype-picker-palette">
                <button
                  type="button"
                  className={`prototype-picker-trigger${showPalettePicker ? ' selected' : ''}`}
                  aria-expanded={showPalettePicker}
                  aria-controls="prototype-palette-list"
                  onClick={() => {
                    setShowPalettePicker((open) => !open);
                    setShowFeaturePicker(false);
                  }}
                >
                  <i className="bi bi-palette2" aria-hidden="true" /> Paleta de colores <i className="bi bi-chevron-up" aria-hidden="true" />
                </button>
                {showPalettePicker && (
                  <div className="prototype-picker-panel prototype-palette-panel" id="prototype-palette-list" role="region" aria-label="Elige una paleta">
                    <div className="prototype-picker-panel-heading"><strong>Paletas que combinan</strong><span>Elige una para añadirla a tu mensaje</span></div>
                    <div className="prototype-palette-list">
                      {palettes.map((palette) => (
                        <button className="prototype-palette-option" key={palette.name} type="button" onClick={() => addPalette(palette)}>
                          <strong>{palette.name}</strong>
                          <span className="prototype-palette-colors">
                            {palette.colors.map((color) => (
                              <span className="prototype-palette-color" key={color.name}>
                                <span className="prototype-color-swatch" style={{ backgroundColor: color.hex }} />
                                <span>{color.name}</span>
                              </span>
                            ))}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="prototype-picker prototype-picker-feature">
                <button
                  type="button"
                  className={`prototype-picker-trigger${showFeaturePicker ? ' selected' : ''}`}
                  aria-expanded={showFeaturePicker}
                  aria-controls="prototype-feature-list"
                  onClick={() => {
                    setShowFeaturePicker((open) => !open);
                    setShowPalettePicker(false);
                  }}
                >
                  <i className="bi bi-plus-circle" aria-hidden="true" /> Agregar función <i className="bi bi-chevron-up" aria-hidden="true" />
                </button>
                {showFeaturePicker && (
                  <div className="prototype-picker-panel prototype-feature-panel" id="prototype-feature-list" role="region" aria-label="Elige una función adicional">
                    <div className="prototype-picker-panel-heading"><strong>Funciones para agregar</strong><span>Se incluirá en el mensaje para la IA</span></div>
                    <div className="prototype-feature-list">
                      {extraFeatures.map((feature) => (
                        <button className="prototype-feature-option" key={feature.name} type="button" onClick={() => addFeature(feature)}>
                          <span className="prototype-feature-option-icon"><i className="bi bi-plus-lg" aria-hidden="true" /></span>
                          <span><strong>{feature.name}</strong><small>{feature.description}</small></span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <label className="visually-hidden" htmlFor="prototype-message">Mensaje para la IA</label>
            <textarea
              id="prototype-message"
              value={messageDraft}
              onChange={(event) => setMessageDraft(event.target.value)}
              placeholder="Escribe un mensaje… Ej.: haz el panel más simple y resalta los productos con poco stock."
              maxLength={8000}
              rows={3}
              disabled={sending || loadingConversation}
            />
            <div className="prototype-composer-footer">
              <span><i className="bi bi-shield-check" aria-hidden="true" /> Tus selecciones se agregan al mensaje; tú decides cuándo enviarlo.</span>
              <button type="submit" className="prototype-send-button" disabled={!messageDraft.trim() || sending || loadingConversation}>
                {sending ? 'Generando' : 'Enviar'} <i className="bi bi-arrow-up" aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>

        <section className="prototype-preview-panel" aria-label="Vista previa del prototipo">
          <div className="prototype-preview-toolbar">
            <div className="prototype-preview-label"><i className="bi bi-window" aria-hidden="true" /><span>Vista previa</span><span className="prototype-live-badge"><span /> EN VIVO</span></div>
            <div className="prototype-preview-actions">
              <div className="prototype-device-switch" role="group" aria-label="Tamaño de vista previa">
                <button type="button" className={previewMode === 'desktop' ? 'selected' : ''} aria-label="Vista de escritorio" aria-pressed={previewMode === 'desktop'} onClick={() => setPreviewMode('desktop')}><i className="bi bi-laptop" aria-hidden="true" /></button>
                <button type="button" className={previewMode === 'mobile' ? 'selected' : ''} aria-label="Vista móvil" aria-pressed={previewMode === 'mobile'} onClick={() => setPreviewMode('mobile')}><i className="bi bi-phone" aria-hidden="true" /></button>
              </div>
              {currentHtml && (
                <button type="button" className={`prototype-source-toggle${showSource ? ' selected' : ''}`} onClick={() => setShowSource((visible) => !visible)}>
                  <i className="bi bi-code-slash" aria-hidden="true" /> {showSource ? 'Vista' : 'Código'}
                </button>
              )}
            </div>
          </div>

          <div className={`prototype-preview-canvas${previewMode === 'mobile' ? ' prototype-preview-canvas-mobile' : ''}`}>
            {currentHtml ? (
              showSource ? (
                <pre className="prototype-source-code">{currentHtml}</pre>
              ) : (
                <div className={`prototype-device-frame${previewMode === 'mobile' ? ' prototype-device-frame-mobile' : ''}`}>
                  <iframe
                    title={`Vista previa de ${baseSoftware.name}`}
                    srcDoc={previewDocument(currentHtml)}
                    sandbox=""
                    referrerPolicy="no-referrer"
                  />
                </div>
              )
            ) : (
              <div className="prototype-preview-empty">
                <div className="prototype-preview-empty-art">
                  <span className="preview-art-sidebar" /><span className="preview-art-top" />
                  <span className="preview-art-card preview-art-card-one" /><span className="preview-art-card preview-art-card-two" />
                  <span className="preview-art-chart" />
                </div>
                <strong>Tu diseño aparecerá aquí</strong>
                <p>Escribe tu primera idea para que la IA prepare una vista previa basada en {baseSoftware.name}.</p>
              </div>
            )}
          </div>
          <div className="prototype-preview-footer">
            <span><i className="bi bi-info-circle" aria-hidden="true" /> Los cambios se guardan automáticamente</span>
            <span>{previewMode === 'mobile' ? '375 px' : 'Vista adaptable'}</span>
          </div>
        </section>
      </section>

      {showRequestForm && activePrototype && (
        <div className="prototype-modal-backdrop">
          <section className="prototype-request-modal" role="dialog" aria-modal="true" aria-labelledby="prototype-request-title">
            <div className="prototype-request-modal-heading">
              <div><span className="prototype-create-icon"><i className="bi bi-send" aria-hidden="true" /></span><div><p className="prototype-eyebrow">SIGUIENTE PASO</p><h2 id="prototype-request-title">Solicitar desarrollo</h2></div></div>
              <button type="button" className="prototype-close-button" aria-label="Cerrar formulario" onClick={() => setShowRequestForm(false)}><i className="bi bi-x-lg" /></button>
            </div>
            {requestSent ? (
              <div className="prototype-request-success" role="status"><i className="bi bi-check-circle-fill" aria-hidden="true" /><h3>¡Solicitud enviada!</h3><p>Recibimos tus datos y el historial de esta conversación. Nos pondremos en contacto contigo.</p><button type="button" className="prototype-primary-button" onClick={() => setShowRequestForm(false)}>Volver al prototipo</button></div>
            ) : (
              <form className="prototype-request-form" onSubmit={submitRequest}>
                <p className="prototype-request-intro">Enviaremos tus datos y el historial de esta conversación junto con <strong>{baseSoftware.name}</strong>.</p>
                <div className="prototype-request-fields">
                  <label>Nombre<input value={user.name || ''} readOnly /></label>
                  <label>Correo electrónico<input type="email" value={user.email || ''} readOnly /></label>
                  <label>Empresa o negocio<input maxLength={180} value={requestCompany} onChange={(event) => setRequestCompany(event.target.value)} placeholder="Nombre del negocio" /></label>
                  <label>Teléfono<input type="tel" maxLength={60} value={requestPhone} onChange={(event) => setRequestPhone(event.target.value)} placeholder="Número de contacto" /></label>
                  <label className="prototype-field-wide">Presupuesto estimado (opcional)<input maxLength={120} value={requestBudget} onChange={(event) => setRequestBudget(event.target.value)} placeholder="Ej.: Aún por definir" /></label>
                  <label className="prototype-field-wide">Conversación y detalles<textarea required maxLength={50000} rows={7} value={requestDetails} onChange={(event) => setRequestDetails(event.target.value)} /></label>
                </div>
                {requestError && <div className="prototype-alert" role="alert"><i className="bi bi-exclamation-circle" aria-hidden="true" /> {requestError}</div>}
                <div className="prototype-request-footer"><span><i className="bi bi-shield-check" aria-hidden="true" /> Tu información se usará para atender esta solicitud.</span><button type="submit" className="prototype-primary-button" disabled={requestSending}>{requestSending ? 'Enviando...' : 'Enviar solicitud'} <i className="bi bi-arrow-right" aria-hidden="true" /></button></div>
              </form>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
