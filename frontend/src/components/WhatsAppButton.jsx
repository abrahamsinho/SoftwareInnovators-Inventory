import '../styles/whatsAppButton.css';

const configuredUrl = import.meta.env.VITE_WHATSAPP_URL?.trim();
let whatsappUrl = '';

if (configuredUrl) {
  try {
    const url = new URL(configuredUrl);
    const validHosts = ['wa.me', 'api.whatsapp.com', 'chat.whatsapp.com', 'whatsapp.com', 'www.whatsapp.com'];
    if (url.protocol === 'https:' && validHosts.includes(url.hostname)) {
      whatsappUrl = url.toString();
    }
  } catch {
    whatsappUrl = '';
  }
}

export default function WhatsAppButton() {
  if (whatsappUrl) {
    return (
      <a
        className="whatsapp-float"
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contactar por WhatsApp"
        title="Contactar por WhatsApp"
      >
        <i className="bi bi-whatsapp" aria-hidden="true" />
      </a>
    );
  }

  return (
    <button
      className="whatsapp-float whatsapp-float-pending"
      type="button"
      disabled
      aria-label="WhatsApp estará disponible próximamente"
      title="WhatsApp estará disponible próximamente"
    >
      <i className="bi bi-whatsapp" aria-hidden="true" />
      <span>Próximamente</span>
    </button>
  );
}
