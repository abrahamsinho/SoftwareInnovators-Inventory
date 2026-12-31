import { useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { requestsApi } from '../services/api.js';
import '../styles/quoteWizard.css';

const steps = [
  { title: 'Tu negocio', icon: 'bi-shop' },
  { title: 'Cambios opcionales', icon: 'bi-sliders' },
  { title: 'Contacto', icon: 'bi-person-lines-fill' }
];

const timelines = [
  'Lo antes posible',
  'En 1 a 3 meses',
  'En 3 a 6 meses',
  'Sin fecha definida'
];

const businessTypes = [
  'Tienda o comercio',
  'Supermercado o minimercado',
  'Depósito o distribuidora',
  'Otro'
];

const changeOptions = [
  'Actualizar colores e imagen',
  'Simplificar las pantallas',
  'Adaptar el flujo de ventas',
  'Personalizar reportes',
  'Configurar permisos para el equipo',
  'Optimizar para celulares',
  'Integrar con otros servicios'
];

const featureOptions = [
  'Alertas de stock bajo',
  'Proveedores y compras',
  'Múltiples sucursales',
  'Códigos de barras',
  'Control de vencimientos',
  'Roles y permisos',
  'Ganancias y márgenes',
  'Exportar reportes'
];

const phonePrefixes = [
  { code: '+57', country: 'Colombia' },
  { code: '+52', country: 'México' },
  { code: '+1', country: 'EE. UU. / Canadá' },
  { code: '+34', country: 'España' },
  { code: '+51', country: 'Perú' },
  { code: '+54', country: 'Argentina' },
  { code: '+56', country: 'Chile' },
  { code: '+593', country: 'Ecuador' },
  { code: '+58', country: 'Venezuela' }
];

const phoneFormats = {
  '+57': { groups: [3, 3, 4], placeholder: '300 123 4567' },
  '+52': { groups: [2, 4, 4], placeholder: '55 1234 5678' },
  '+1': { groups: [3, 3, 4], placeholder: '202 555 0123' },
  '+34': { groups: [3, 2, 2, 2], placeholder: '612 34 56 78' },
  '+51': { groups: [3, 3, 3], placeholder: '999 123 456' },
  '+54': { groups: [2, 4, 4], placeholder: '11 2345 6789' },
  '+56': { groups: [1, 4, 4], placeholder: '9 1234 5678' },
  '+593': { groups: [1, 4, 4], placeholder: '9 1234 5678' },
  '+58': { groups: [3, 3, 4], placeholder: '412 123 4567' }
};

const currencies = [
  { code: 'COP', label: 'COP · Peso colombiano' },
  { code: 'USD', label: 'USD · Dólar estadounidense' },
  { code: 'MXN', label: 'MXN · Peso mexicano' },
  { code: 'EUR', label: 'EUR · Euro' },
  { code: 'PEN', label: 'PEN · Sol peruano' },
  { code: 'CLP', label: 'CLP · Peso chileno' },
  { code: 'ARS', label: 'ARS · Peso argentino' }
];

function getPhoneFormat(countryCode) {
  return phoneFormats[countryCode] || phoneFormats['+57'];
}

function getPhoneDigitLimit(countryCode) {
  return getPhoneFormat(countryCode).groups.reduce((total, groupSize) => total + groupSize, 0);
}

function formatPhone(value, countryCode) {
  const { groups } = getPhoneFormat(countryCode);
  const digits = value.replace(/\D/g, '').slice(0, getPhoneDigitLimit(countryCode));
  const parts = [];
  let offset = 0;

  groups.forEach((groupSize) => {
    const group = digits.slice(offset, offset + groupSize);
    if (group) parts.push(group);
    offset += groupSize;
  });

  return parts.join(' ');
}

function phoneCaretPosition(value, digitIndex) {
  if (digitIndex === 0) return 0;
  let digitsSeen = 0;
  for (let index = 0; index < value.length; index += 1) {
    if (/\d/.test(value[index])) digitsSeen += 1;
    if (digitsSeen >= digitIndex) return index + 1;
  }
  return value.length;
}

function formatAmount(value) {
  if (!value) return '';
  return new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(Number(value));
}

function formatAmountInput(value) {
  return `$ ${formatAmount(value)}`;
}

function formatMoney(value, currency) {
  return value ? `${currency} $ ${formatAmount(value)}` : '';
}

function trimTranscript(value) {
  const transcript = String(value || '').trim();
  return transcript.length > 30000
    ? `[Historial resumido a los últimos mensajes]\n\n${transcript.slice(-30000)}`
    : transcript;
}

export default function QuoteWizard({ user, software, prototypeId, conversation = '', onClose }) {
  const location = useLocation();
  const [step, setStep] = useState(0);
  const [customizationPage, setCustomizationPage] = useState(0);
  const [business, setBusiness] = useState('');
  const [industry, setIndustry] = useState('');
  const [otherIndustry, setOtherIndustry] = useState('');
  const [timeline, setTimeline] = useState('');
  const [budgetAmount, setBudgetAmount] = useState('');
  const budgetInputRef = useRef(null);
  const budgetCaretRef = useRef(null);
  const [currency, setCurrency] = useState('COP');
  const [selectedChanges, setSelectedChanges] = useState([]);
  const [otherChangesSelected, setOtherChangesSelected] = useState(false);
  const [otherChanges, setOtherChanges] = useState('');
  const [selectedFeatures, setSelectedFeatures] = useState([]);
  const [otherFeaturesSelected, setOtherFeaturesSelected] = useState(false);
  const [otherFeatures, setOtherFeatures] = useState('');
  const [phonePrefix, setPhonePrefix] = useState('+57');
  const [phone, setPhone] = useState('');
  const phoneInputRef = useRef(null);
  const phoneCaretRef = useRef(null);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const requestedChanges = [
    ...selectedChanges,
    ...(otherChangesSelected && otherChanges.trim() ? [`Otro: ${otherChanges.trim()}`] : [])
  ];
  const requestedFeatures = [
    ...selectedFeatures,
    ...(otherFeaturesSelected && otherFeatures.trim() ? [`Otra función: ${otherFeatures.trim()}`] : [])
  ];

  useLayoutEffect(() => {
    const input = budgetInputRef.current;
    const digitIndex = budgetCaretRef.current;
    if (!input || digitIndex === null) return;
    const caret = digitIndex === 0 ? 2 : 2 + digitIndex + Math.floor((digitIndex - 1) / 3);
    input.setSelectionRange(caret, caret);
    budgetCaretRef.current = null;
  }, [budgetAmount]);

  useLayoutEffect(() => {
    const input = phoneInputRef.current;
    const digitIndex = phoneCaretRef.current;
    if (!input || digitIndex === null) return;
    const caret = phoneCaretPosition(formatPhone(phone, phonePrefix), digitIndex);
    input.setSelectionRange(caret, caret);
    phoneCaretRef.current = null;
  }, [phone, phonePrefix]);

  function validateStep() {
    if (step === 0) {
      if (!business.trim()) return 'Indica el nombre de tu negocio.';
      if (industry === 'Otro' && !otherIndustry.trim()) return 'Indica a qué se dedica tu negocio.';
      if (!timeline) return 'Selecciona cuándo te gustaría tener el software.';
    }
    if (step === 1 && customizationPage === 0 && otherChangesSelected && otherChanges.trim().length < 8) {
      return 'Cuéntanos un poco más sobre el cambio adicional.';
    }
    if (step === 1 && customizationPage === 1 && otherFeaturesSelected && otherFeatures.trim().length < 5) {
      return 'Describe brevemente la función adicional.';
    }
    if (step === 2 && phone.replace(/\D/g, '').length < 7) return 'Ingresa un teléfono válido para que podamos contactarte.';
    return '';
  }

  function toggleOption(value, setSelected) {
    setSelected((current) => current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value]);
  }

  function nextStep() {
    const validationError = validateStep();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    if (step === 1 && customizationPage === 0) {
      setCustomizationPage(1);
      return;
    }
    if (step === 0) setCustomizationPage(0);
    setStep((current) => Math.min(current + 1, steps.length - 1));
  }

  async function submitRequest(event) {
    event.preventDefault();
    if (step < steps.length - 1) {
      nextStep();
      return;
    }
    const validationError = validateStep();
    if (validationError) {
      setError(validationError);
      return;
    }
    if (!user || sending) return;

    setSending(true);
    setError('');
    const transcript = trimTranscript(conversation);
    const details = [
      `Software solicitado: ${software.name}`,
      `Negocio: ${business.trim()}`,
      `Actividad del negocio: ${industry === 'Otro' ? otherIndustry.trim() || 'Otra actividad' : industry || 'No especificada'}`,
      `Plazo deseado: ${timeline}`,
      `Presupuesto aproximado: ${budgetAmount ? formatMoney(budgetAmount, currency) : 'No especificado'}`,
      `Cambios solicitados:\n${requestedChanges.length ? `- ${requestedChanges.join('\n- ')}` : 'Ninguno por ahora'}`,
      `Funciones adicionales:\n${requestedFeatures.length ? `- ${requestedFeatures.join('\n- ')}` : 'Ninguna por ahora'}`,
      transcript ? `\nConversación de personalización con IA:\n${transcript}` : ''
    ].filter(Boolean).join('\n\n');

    try {
      await requestsApi.create({
        ...(prototypeId ? { prototypeId } : {}),
        name: user.name,
        email: user.email,
        phone: `${phonePrefix} ${formatPhone(phone, phonePrefix)}`,
        company: business.trim(),
        budget: budgetAmount,
        details
      });
      setSent(true);
    } catch (requestError) {
      setError(requestError.message || 'No se pudo enviar la solicitud. Inténtalo de nuevo.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="quote-modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="quote-wizard" role="dialog" aria-modal="true" aria-labelledby="quote-title">
        <header className="quote-wizard-header">
          <div>
            <p className="quote-eyebrow">COTIZACIÓN PERSONALIZADA</p>
            <h2 id="quote-title">{sent ? 'Solicitud recibida' : 'Cuéntanos sobre tu proyecto'}</h2>
          </div>
          <button className="quote-close" type="button" aria-label="Cerrar formulario" onClick={onClose}>
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </header>

        {!user ? (
          <div className="quote-login-required">
            <span><i className="bi bi-person-lock" aria-hidden="true" /></span>
            <h3>Inicia sesión para solicitar una cotización</h3>
            <p>Así podremos asociar tu solicitud a tu cuenta y responderte.</p>
            <Link to="/login" state={{ from: `${location.pathname}${location.search}` }} className="quote-primary-button">
              Iniciar sesión <i className="bi bi-arrow-right" aria-hidden="true" />
            </Link>
          </div>
        ) : sent ? (
          <div className="quote-success" role="status">
            <span><i className="bi bi-check-lg" aria-hidden="true" /></span>
            <h3>¡Gracias, {user.name}!</h3>
            <p>Recibimos tu solicitud para <strong>{software.name}</strong>. Uno de nuestros desarrolladores se comunicará con usted para conversar sobre la cotización.</p>
            <button type="button" className="quote-primary-button" onClick={onClose}>Listo</button>
          </div>
        ) : (
          <>
            <ol className="quote-stepper" aria-label={`Paso ${step + 1} de ${steps.length}`}>
              {steps.map((item, index) => (
                <li className={`quote-step${index === step ? ' quote-step-current' : ''}${index < step ? ' quote-step-done' : ''}`} key={item.title}>
                  <span><i className={`bi ${index < step ? 'bi-check-lg' : item.icon}`} aria-hidden="true" /></span>
                  <small>{item.title}</small>
                </li>
              ))}
            </ol>

              <p className="quote-nonbinding-note">
                <i className="bi bi-info-circle" aria-hidden="true" />
                Solicitar una cotización no te compromete a contratar.
              </p>

            <form onSubmit={submitRequest} noValidate>
              <div className="quote-step-content" key={step}>
                {step === 0 && (
                  <>
                    <div className="quote-section-heading">
                      <h3>Empecemos por tu negocio</h3>
                      <p>Esto nos ayuda a entender el contexto de la solución.</p>
                    </div>
                    <label className="quote-field">
                      Software de interés
                      <input value={software.name} readOnly aria-readonly="true" />
                    </label>
                    <label className="quote-field">
                      Nombre del negocio <span>*</span>
                      <input autoFocus maxLength={180} value={business} onChange={(event) => setBusiness(event.target.value)} placeholder="Ej.: Mi tienda" required />
                    </label>
                    <label className="quote-field">
                      ¿A qué se dedica tu negocio? <small>Opcional</small>
                      <select value={industry} onChange={(event) => setIndustry(event.target.value)}>
                        <option value="">Selecciona una opción</option>
                        {businessTypes.map((option) => <option key={option} value={option}>{option}</option>)}
                      </select>
                    </label>
                    {industry === 'Otro' && (
                      <label className="quote-field">
                        Cuéntanos a qué se dedica
                        <input maxLength={180} value={otherIndustry} onChange={(event) => setOtherIndustry(event.target.value)} placeholder="Actividad de tu negocio" />
                      </label>
                    )}
                    <fieldset className="quote-option-fieldset">
                      <legend>¿Cuándo te gustaría tenerlo? <span>*</span></legend>
                      <div className="quote-timeline-options">
                        {timelines.map((option) => (
                          <button className={`quote-choice${timeline === option ? ' quote-choice-selected' : ''}`} type="button" key={option} aria-pressed={timeline === option} onClick={() => setTimeline(option)}>
                            <i className={`bi ${timeline === option ? 'bi-check-circle-fill' : 'bi-circle'}`} aria-hidden="true" />{option}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                    <fieldset className="quote-option-fieldset">
                      <legend>Presupuesto aproximado <small>Opcional</small></legend>
                      <div className="quote-money-input">
                        <select aria-label="Moneda del presupuesto" value={currency} onChange={(event) => setCurrency(event.target.value)}>
                          {currencies.map((item) => <option value={item.code} key={item.code}>{item.code}</option>)}
                        </select>
                        <input
                          ref={budgetInputRef}
                          aria-label="Monto aproximado"
                          inputMode="numeric"
                          value={formatAmountInput(budgetAmount)}
                          onChange={(event) => {
                            const cursor = event.currentTarget.selectionStart || 0;
                            budgetCaretRef.current = event.currentTarget.value.slice(0, cursor).replace(/\D/g, '').length;
                            setBudgetAmount(event.currentTarget.value.replace(/\D/g, '').slice(0, 15));
                          }}
                        />
                      </div>
                      <small className="quote-helper">El monto se muestra con separador de miles.</small>
                    </fieldset>
                  </>
                )}

                {step === 1 && (
                  <>
                    <div className="quote-substep-heading">
                      <span>{customizationPage === 0 ? 'CAMBIOS AL SOFTWARE' : 'FUNCIONES ADICIONALES'}</span>
                      <div>
                        <strong>Parte {customizationPage + 1} de 2</strong>
                        <span className="quote-substep-progress" aria-hidden="true">
                          <i className={customizationPage === 0 ? 'active' : ''} />
                          <i className={customizationPage === 1 ? 'active' : ''} />
                        </span>
                      </div>
                    </div>
                    {customizationPage === 0 ? (
                      <>
                        <fieldset className="quote-option-fieldset">
                          <legend>Cambios sugeridos <small>Opcional · elige varios o continúa sin cambios</small></legend>
                          <div className="quote-checklist">
                            {changeOptions.map((option) => (
                              <button className={`quote-choice${selectedChanges.includes(option) ? ' quote-choice-selected' : ''}`} type="button" key={option} aria-pressed={selectedChanges.includes(option)} onClick={() => toggleOption(option, setSelectedChanges)}>
                                <i className={`bi ${selectedChanges.includes(option) ? 'bi-check-square-fill' : 'bi-square'}`} aria-hidden="true" />{option}
                              </button>
                            ))}
                            <button className={`quote-choice${otherChangesSelected ? ' quote-choice-selected' : ''}`} type="button" aria-pressed={otherChangesSelected} onClick={() => setOtherChangesSelected((selected) => !selected)}>
                              <i className={`bi ${otherChangesSelected ? 'bi-check-square-fill' : 'bi-square'}`} aria-hidden="true" />Otro cambio
                            </button>
                          </div>
                        </fieldset>
                        {otherChangesSelected && (
                          <label className="quote-field">
                            Describe el cambio adicional <span>*</span>
                            <textarea className="quote-customization-textarea" maxLength={4000} rows={2} value={otherChanges} onChange={(event) => setOtherChanges(event.target.value)} placeholder="Describe brevemente tu idea..." />
                          </label>
                        )}
                      </>
                    ) : (
                      <>
                        <fieldset className="quote-option-fieldset">
                          <legend>Funciones adicionales <small>Opcional · elige varias o continúa sin cambios</small></legend>
                          <div className="quote-checklist quote-feature-checklist">
                            {featureOptions.map((option) => (
                              <button className={`quote-choice${selectedFeatures.includes(option) ? ' quote-choice-selected' : ''}`} type="button" key={option} aria-pressed={selectedFeatures.includes(option)} onClick={() => toggleOption(option, setSelectedFeatures)}>
                                <i className={`bi ${selectedFeatures.includes(option) ? 'bi-check-square-fill' : 'bi-square'}`} aria-hidden="true" />{option}
                              </button>
                            ))}
                            <button className={`quote-choice${otherFeaturesSelected ? ' quote-choice-selected' : ''}`} type="button" aria-pressed={otherFeaturesSelected} onClick={() => setOtherFeaturesSelected((selected) => !selected)}>
                              <i className={`bi ${otherFeaturesSelected ? 'bi-check-square-fill' : 'bi-square'}`} aria-hidden="true" />Otra función
                            </button>
                          </div>
                        </fieldset>
                        {otherFeaturesSelected && (
                          <label className="quote-field">
                            ¿Qué otra función necesitas?
                            <textarea className="quote-customization-textarea" maxLength={4000} rows={2} value={otherFeatures} onChange={(event) => setOtherFeatures(event.target.value)} placeholder="Describe la función adicional..." />
                          </label>
                        )}
                      </>
                    )}
                    {conversation && <p className="quote-context-note"><i className="bi bi-stars" aria-hidden="true" /> También adjuntaremos el historial de tu personalización con IA.</p>}
                  </>
                )}

                {step === 2 && (
                  <>
                    <div className="quote-section-heading">
                      <h3>¿Cómo te contactamos?</h3>
                      <p>Usaremos estos datos para conversar sobre la cotización.</p>
                    </div>
                    <label className="quote-field">
                      Nombre
                      <input value={user.name || ''} readOnly aria-readonly="true" />
                    </label>
                    <label className="quote-field">
                      Correo electrónico
                      <input type="email" value={user.email || ''} readOnly aria-readonly="true" />
                    </label>
                    <label className="quote-field">
                      Teléfono o WhatsApp <span>*</span>
                      <div className="quote-phone-input">
                        <select
                          aria-label="Código de país"
                          value={phonePrefix}
                          onChange={(event) => {
                            const countryCode = event.target.value;
                            phoneCaretRef.current = Math.min(phone.length, getPhoneDigitLimit(countryCode));
                            setError('');
                            setPhonePrefix(countryCode);
                            setPhone((current) => current.slice(0, getPhoneDigitLimit(countryCode)));
                          }}
                        >
                          {phonePrefixes.map((item) => <option value={item.code} key={item.code}>{item.code} · {item.country}</option>)}
                        </select>
                        <input
                          autoFocus
                          inputMode="tel"
                          maxLength={getPhoneDigitLimit(phonePrefix) + getPhoneFormat(phonePrefix).groups.length - 1}
                          ref={phoneInputRef}
                          type="tel"
                          value={formatPhone(phone, phonePrefix)}
                          onChange={(event) => {
                            const cursor = event.target.selectionStart ?? event.target.value.length;
                            phoneCaretRef.current = event.target.value.slice(0, cursor).replace(/\D/g, '').length;
                            setError('');
                            setPhone(event.target.value.replace(/\D/g, '').slice(0, getPhoneDigitLimit(phonePrefix)));
                          }}
                          placeholder={getPhoneFormat(phonePrefix).placeholder}
                          required
                        />
                      </div>
                      <small className="quote-helper">Ingresa el número sin el indicativo; se aplicará el formato de tu país.</small>
                    </label>
                    <div className="quote-review">
                      <strong><i className="bi bi-clipboard-check" aria-hidden="true" /> Resumen de tu solicitud</strong>
                      <span>{software.name} · {timeline} · {budgetAmount ? formatMoney(budgetAmount, currency) : 'Presupuesto por definir'}</span>
                      <p>
                        {requestedChanges.length ? `Cambios: ${requestedChanges.join(' · ')}` : 'Cambios: ninguno por ahora'}
                        {requestedFeatures.length > 0 && `\nFunciones: ${requestedFeatures.join(' · ')}`}
                        {phone && `\nContacto: ${phonePrefix} ${formatPhone(phone, phonePrefix)}`}
                      </p>
                    </div>
                  </>
                )}
              </div>

              {error && <div className="quote-error" role="alert"><i className="bi bi-exclamation-circle" aria-hidden="true" /> {error}</div>}

              <footer className="quote-wizard-footer">
                <span><i className="bi bi-lock" aria-hidden="true" /> Tus datos solo se usarán para esta cotización.</span>
                {step > 0 && (
                  <button
                    className="quote-secondary-button"
                    type="button"
                    onClick={() => {
                      setError('');
                      if (step === 1 && customizationPage === 1) {
                        setCustomizationPage(0);
                        return;
                      }
                      setStep((current) => current - 1);
                    }}
                  >
                    {step === 1 && customizationPage === 1 ? 'Cambios sugeridos' : 'Atrás'}
                  </button>
                )}
                {step < steps.length - 1 ? (
                  <button className="quote-primary-button" type="button" onClick={nextStep}>
                    {step === 1 && customizationPage === 0
                      ? 'Siguiente parte'
                      : step === 1 && !requestedChanges.length && !requestedFeatures.length
                        ? 'Omitir este paso'
                        : 'Continuar'}
                    <i className={`bi ${step === 1 && customizationPage === 0 ? 'bi-arrow-right' : step === 1 && !requestedChanges.length && !requestedFeatures.length ? 'bi-skip-forward' : 'bi-arrow-right'}`} aria-hidden="true" />
                  </button>
                ) : (
                  <button className="quote-primary-button" type="submit" disabled={sending}>{sending ? 'Enviando...' : 'Solicitar cotización'} <i className={`bi ${sending ? 'bi-hourglass-split' : 'bi-send'}`} aria-hidden="true" /></button>
                )}
              </footer>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
