import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { aiApi, prototypesApi } from '../../services/api.js';
import QuoteWizard from '../../components/QuoteWizard.jsx';
import { getSoftwareBySlug } from './softwareCatalog.js';
import '../../styles/prototipado.css';

const designGoals = [
  { title: 'Trabajar más rápido', description: 'Reducir pasos para las tareas frecuentes.' },
  { title: 'Ver lo importante', description: 'Dar prioridad a los datos clave.' },
  { title: 'Evitar errores', description: 'Hacer más claras las alertas y acciones.' },
  { title: 'Facilitar el uso', description: 'Mantener la pantalla simple y fácil de aprender.' }
];

const visualStyles = [
  { title: 'Conservar el estilo actual', description: 'Respetar los colores y la identidad de la captura.' },
  { title: 'Claro y moderno', description: 'Fondo claro, espacios limpios y acentos suaves.' },
  { title: 'Oscuro profesional', description: 'Tonos oscuros con buen contraste y acentos definidos.' },
  { title: 'Minimalista', description: 'Menos elementos y enfoque en el contenido.' }
];

function elementsForSection(label = '') {
  const section = label.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (section.includes('inventario')) return ['Niveles de stock', 'Alertas de stock bajo', 'Movimientos recientes', 'Filtros por categoría'];
  if (section.includes('producto')) return ['Búsqueda rápida', 'Precio y existencias', 'Categorías visibles', 'Acciones para editar'];
  if (section.includes('venta')) return ['Búsqueda de productos', 'Resumen de compra', 'Método de pago', 'Ventas recientes'];
  if (section.includes('cliente')) return ['Datos de contacto', 'Saldos pendientes', 'Historial de compras', 'Búsqueda de clientes'];
  if (section.includes('categoria')) return ['Lista de categorías', 'Cantidad de productos', 'Búsqueda y filtros', 'Acciones para editar'];
  if (section.includes('comprobante')) return ['Datos de la venta', 'Detalle de productos', 'Total y método de pago', 'Acción para imprimir'];
  if (section.includes('reporte')) return ['Indicadores principales', 'Filtro por fechas', 'Gráficos claros', 'Acción para exportar'];
  if (section.includes('copia') || section.includes('respaldo')) return ['Última copia guardada', 'Acción para crear respaldo', 'Historial de copias', 'Acción para restaurar'];
  if (section.includes('sesion') || section.includes('login') || section.includes('acceso')) return ['Inicio de sesión claro', 'Identidad del negocio', 'Recuperar contraseña', 'Mensajes de validación'];
  return ['Indicadores principales', 'Alertas importantes', 'Actividad reciente', 'Acciones rápidas'];
}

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

function buildPlanMessage(software, section, goal, style, elements) {
  return [
    `Plan de personalización de ${software.name}`,
    `Pantalla seleccionada: ${section.label}.`,
    `Objetivo: ${goal}.`,
    `Estilo visual: ${style}.`,
    `Elementos seleccionados: ${elements.join(', ')}.`,
    `Analiza la captura adjunta de "${section.label}" y úsala como referencia visual. Rediseña solo esta pantalla del software: conserva su propósito y funciones reconocibles, aplica las selecciones anteriores, usa textos en español y datos de ejemplo realistas. No conviertas el resultado en una página de marketing ni en otra sección del software. No hagas preguntas: el plan ya está definido. Devuelve ahora un documento HTML completo con CSS integrado para la vista previa.`
  ].join('\n');
}

async function imageAsDataUrl(source) {
  const response = await fetch(source);
  if (!response.ok) throw new Error('No se pudo cargar la captura elegida.');
  const image = await response.blob();
  if (image.type !== 'image/png') throw new Error('La captura de referencia no tiene un formato compatible.');

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('No se pudo preparar la captura para la IA.'));
    reader.readAsDataURL(image);
  });
}

export default function PrototipadoIA({ user }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const baseSlug = searchParams.get('base');
  const prototypeId = searchParams.get('prototype');
  const baseSoftware = getSoftwareBySlug(baseSlug);
  const gallery = baseSoftware?.gallery || [];
  const requestedSection = Number.parseInt(searchParams.get('section') || '0', 10);
  const sectionIndex = Number.isInteger(requestedSection) && requestedSection >= 0 && requestedSection < gallery.length
    ? requestedSection
    : 0;
  const selectedSection = gallery[sectionIndex];
  const sectionElements = elementsForSection(selectedSection?.label);
  const [activePrototype, setActivePrototype] = useState(null);
  const [messages, setMessages] = useState([]);
  const [currentHtml, setCurrentHtml] = useState('');
  const [loadingConversation, setLoadingConversation] = useState(Boolean(prototypeId));
  const [sending, setSending] = useState(false);
  const [planStep, setPlanStep] = useState(0);
  const [selectedGoal, setSelectedGoal] = useState(designGoals[0].title);
  const [selectedStyle, setSelectedStyle] = useState(visualStyles[0].title);
  const [selectedElements, setSelectedElements] = useState([]);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showSource, setShowSource] = useState(false);
  const [previewMode, setPreviewMode] = useState('desktop');
  const [pageError, setPageError] = useState('');
  const [chatError, setChatError] = useState('');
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

  useEffect(() => {
    setPlanStep(0);
    setSelectedElements([]);
  }, [sectionIndex]);

  const activeType = useMemo(
    () => activePrototype?.systemType === 'store' ? 'Prototipo basado en software de comercio' : 'Prototipo personalizado',
    [activePrototype]
  );

  function selectSection(index) {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('base', baseSoftware.slug);
    nextParams.set('section', String(index));
    setSearchParams(nextParams, { replace: true });
  }

  function toggleElement(element) {
    setSelectedElements((selected) => (
      selected.includes(element)
        ? selected.filter((item) => item !== element)
        : [...selected, element]
    ));
  }

  async function generatePrototype() {
    if (!baseSoftware || !selectedSection || !user || !selectedElements.length || sending || loadingConversation) return;
    const prompt = buildPlanMessage(baseSoftware, selectedSection, selectedGoal, selectedStyle, selectedElements);

    const previousMessages = messages;
    const userMessage = {
      role: 'user',
      content: prompt,
      displayContent: `Pantalla: ${selectedSection.label}\nObjetivo: ${selectedGoal}\nEstilo: ${selectedStyle}\nElementos: ${selectedElements.join(', ')}`,
      createdAt: new Date().toISOString()
    };
    const pendingMessages = [...previousMessages, userMessage];
    setMessages(pendingMessages);
    setSending(true);
    setChatError('');

    try {
      const image = await imageAsDataUrl(selectedSection.src);
      let prototype = activePrototype;
      if (!prototype) {
        const created = await prototypesApi.create({
          name: `${baseSoftware.name}: ${selectedSection.label}`,
          systemType: baseSoftware.systemType,
          description: `${referenceContext(baseSoftware)}\nPantalla seleccionada: ${selectedSection.label}.`
        });
        prototype = created.data.prototype;
        setActivePrototype(prototype);
        skipHydrationRef.current = prototype.id;
        setSearchParams({
          base: baseSoftware.slug,
          section: String(sectionIndex),
          prototype: prototype.id
        }, { replace: true });
      }

      const request = { prototypeId: prototype.id, message: prompt, image };
      if (previousMessages.length === 0) {
        request.context = `${referenceContext(baseSoftware)}\nPantalla seleccionada: ${selectedSection.label}.`;
      }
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
      setChatError(error.message || 'No se pudo obtener una respuesta de la IA.');
    } finally {
      setSending(false);
    }
  }

  function openRequestForm() {
    if (!activePrototype) return;
    setShowRequestForm(true);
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
          <i className="bi bi-receipt" aria-hidden="true" /> COTIZAR AHORA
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
                <strong>Diseñemos una pantalla a tu medida</strong>
                <p>Elige una captura y completa el plan con opciones. La IA usará esa imagen como referencia visual.</p>
              </div>
            ) : messages.map((message, index) => {
              const isAssistant = message.role === 'assistant';
              const content = isAssistant ? messageText(message.content) : message.displayContent || message.content;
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

          <section className="prototype-guided-plan" aria-label="Plan guiado de personalización">
            <div className="prototype-plan-heading">
              <div><span>PLAN DE PERSONALIZACIÓN</span><strong>Paso {planStep + 1} de 3</strong></div>
              <div className="prototype-plan-progress" aria-hidden="true">
                {[0, 1, 2].map((step) => <span className={step <= planStep ? 'active' : ''} key={step} />)}
              </div>
            </div>

            {planStep === 0 && (
              <div className="prototype-plan-step">
                <h3>¿Qué pantalla quieres adaptar?</h3>
                <p>Selecciona una captura del software; la adjuntaremos como referencia visual.</p>
                <div className="prototype-section-choices" role="radiogroup" aria-label="Pantalla del software">
                  {gallery.map((section, index) => (
                    <button
                      type="button"
                      className={`prototype-section-choice${index === sectionIndex ? ' selected' : ''}`}
                      key={`${section.label}-${index}`}
                      role="radio"
                      aria-checked={index === sectionIndex}
                      onClick={() => selectSection(index)}
                      disabled={sending || loadingConversation}
                    >
                      <img src={section.src} alt="" />
                      <span>{section.label}</span>
                      <i className={`bi ${index === sectionIndex ? 'bi-check-circle-fill' : 'bi-circle'}`} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {planStep === 1 && (
              <div className="prototype-plan-step prototype-plan-preferences">
                <h3>¿Qué resultado buscas?</h3>
                <div className="prototype-plan-options">
                  {designGoals.map((goal) => (
                    <button
                      type="button"
                      className={`prototype-plan-option${selectedGoal === goal.title ? ' selected' : ''}`}
                      key={goal.title}
                      aria-pressed={selectedGoal === goal.title}
                      onClick={() => setSelectedGoal(goal.title)}
                      disabled={sending || loadingConversation}
                    >
                      <strong>{goal.title}</strong><span>{goal.description}</span>
                    </button>
                  ))}
                </div>
                <h3>¿Qué estilo visual prefieres?</h3>
                <div className="prototype-plan-options">
                  {visualStyles.map((style) => (
                    <button
                      type="button"
                      className={`prototype-plan-option${selectedStyle === style.title ? ' selected' : ''}`}
                      key={style.title}
                      aria-pressed={selectedStyle === style.title}
                      onClick={() => setSelectedStyle(style.title)}
                      disabled={sending || loadingConversation}
                    >
                      <strong>{style.title}</strong><span>{style.description}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {planStep === 2 && (
              <div className="prototype-plan-step">
                <h3>¿Qué elementos quieres destacar?</h3>
                <p>Elige uno o varios; las opciones corresponden a {selectedSection?.label.toLowerCase()}.</p>
                <div className="prototype-element-choices">
                  {sectionElements.map((element) => {
                    const selected = selectedElements.includes(element);
                    return (
                      <button
                        type="button"
                        className={`prototype-element-choice${selected ? ' selected' : ''}`}
                        key={element}
                        role="checkbox"
                        aria-checked={selected}
                        onClick={() => toggleElement(element)}
                        disabled={sending || loadingConversation}
                      >
                        <i className={`bi ${selected ? 'bi-check-square-fill' : 'bi-square'}`} aria-hidden="true" />
                        {element}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="prototype-plan-footer">
              {planStep > 0 ? (
                <button type="button" className="prototype-plan-back" onClick={() => setPlanStep((step) => step - 1)} disabled={sending || loadingConversation}>
                  <i className="bi bi-arrow-left" aria-hidden="true" /> Anterior
                </button>
              ) : <span className="prototype-plan-hint"><i className="bi bi-image" aria-hidden="true" /> La captura se adjunta a la IA</span>}
              {planStep < 2 ? (
                <button type="button" className="prototype-plan-next" onClick={() => setPlanStep((step) => step + 1)} disabled={sending || loadingConversation || !selectedSection}>
                  Continuar <i className="bi bi-arrow-right" aria-hidden="true" />
                </button>
              ) : (
                <button type="button" className="prototype-plan-next" onClick={generatePrototype} disabled={!selectedElements.length || sending || loadingConversation}>
                  {sending ? 'Generando…' : activePrototype ? 'Generar nueva versión' : 'Generar prototipo'}
                  <i className="bi bi-stars" aria-hidden="true" />
                </button>
              )}
            </div>
          </section>
        </div>

        <section className="prototype-preview-panel" aria-label="Vista previa del prototipo">
          <div className="prototype-preview-toolbar">
            <div className="prototype-preview-label"><i className="bi bi-window" aria-hidden="true" /><span>Vista previa</span>{currentHtml ? <span className="prototype-live-badge"><span /> EN VIVO</span> : <span className="prototype-reference-badge"><i className="bi bi-image" aria-hidden="true" /> Referencia adjunta</span>}</div>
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
                {selectedSection && <img className="prototype-reference-image" src={selectedSection.src} alt={`Captura de referencia: ${selectedSection.label}`} />}
                <strong>{selectedSection?.label || 'Tu diseño aparecerá aquí'}</strong>
                <p>Esta captura se enviará a la IA para orientar el prototipo de {baseSoftware.name}.</p>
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
        <QuoteWizard
          user={user}
          software={baseSoftware}
          prototypeId={activePrototype.id}
          conversation={transcriptForRequest(baseSoftware, messages)}
          onClose={() => setShowRequestForm(false)}
        />
      )}
    </main>
  );
}
