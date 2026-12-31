import dashboard from '../../assets/Softwares/Tienda-Gestion/dashboard.png';
import inventory from '../../assets/Softwares/Tienda-Gestion/inventory.png';
import products from '../../assets/Softwares/Tienda-Gestion/products.png';
import sales from '../../assets/Softwares/Tienda-Gestion/sales.png';
import customers from '../../assets/Softwares/Tienda-Gestion/customers.png';
import categories from '../../assets/Softwares/Tienda-Gestion/categories.png';
import receipts from '../../assets/Softwares/Tienda-Gestion/receipts.png';
import reports from '../../assets/Softwares/Tienda-Gestion/reports.png';
import backups from '../../assets/Softwares/Tienda-Gestion/backups.png';
import login from '../../assets/Softwares/Tienda-Gestion/login.png';

export const softwareCatalog = [
  {
    slug: 'tienda-gestion',
    name: 'Tienda-Gestión',
    systemType: 'store',
    category: 'Inventario para comercios',
    status: 'En desarrollo',
    summary: 'Una aplicación instalable para PC que ayuda a tiendas, depósitos y supermercados a organizar productos, existencias, ventas y clientes.',
    salesSummary: 'Instala Tienda-Gestión en tu PC y administra productos, inventario, ventas y clientes con una base de datos local e independiente para tu negocio.',
    description: 'Tienda-Gestión es una aplicación de escritorio que centraliza las tareas esenciales de un comercio: organiza el catálogo, consulta existencias, registra ventas, administra clientes y revisa reportes. Los datos de cada versión instalada se guardan en una base de datos local e independiente.',
    designReference: 'Interfaz de gestión con navegación lateral, fondo claro, tarjetas con indicadores del negocio, tablas de actividad y secciones para productos, ventas, clientes e inventario.',
    audience: 'Tiendas, depósitos y supermercados',
    adaptability: 'Cada venta se prepara como una instalación independiente, con su propia base de datos local y las funciones acordadas para ese negocio.',
    requirementsNote: 'Requisitos orientativos para una versión inicial sencilla. El espacio necesario puede crecer según la cantidad de información y las copias de seguridad guardadas.',
    delivery: [
      { icon: 'bi-pc-display', title: 'Instalador para PC', description: 'Carpeta digital con el instalador de la versión adquirida.' },
      { icon: 'bi-journal-text', title: 'Guía de instalación', description: 'Instrucciones para instalar el programa y comenzar a utilizarlo.' },
      { icon: 'bi-database-check', title: 'Base de datos independiente', description: 'Cada instalación almacena los datos de su negocio en una base de datos local propia.' },
      { icon: 'bi-file-earmark-text', title: 'Documentación complementaria', description: 'Material adicional acordado para acompañar esa versión del software.' }
    ],
    requirements: [
      { icon: 'bi-windows', label: 'Sistema operativo', value: 'Windows 10 o posterior, 64 bits (requisito inicial por confirmar).' },
      { icon: 'bi-cpu', label: 'Procesador', value: 'Doble núcleo, 2 GHz o superior.' },
      { icon: 'bi-memory', label: 'Memoria', value: '4 GB de RAM como mínimo.' },
      { icon: 'bi-device-hdd', label: 'Almacenamiento', value: 'Al menos 2 GB libres para instalar; se necesita espacio adicional para los datos y respaldos.' },
      { icon: 'bi-display', label: 'Pantalla', value: 'Resolución mínima de 1366 x 768.' },
      { icon: 'bi-wifi', label: 'Conexión', value: 'No se requiere internet para el uso diario con datos locales. Se necesita para descargar el instalador o recibir soporte en línea.' }
    ],
    preview: dashboard,
    gallery: [
      { src: dashboard, label: 'Resumen del negocio' },
      { src: inventory, label: 'Inventario' },
      { src: products, label: 'Productos' },
      { src: sales, label: 'Ventas' },
      { src: customers, label: 'Clientes' },
      { src: categories, label: 'Categorías' },
      { src: receipts, label: 'Comprobantes' },
      { src: reports, label: 'Reportes' },
      { src: backups, label: 'Copias de seguridad' },
      { src: login, label: 'Inicio de sesión' }
    ],
    features: [
      {
        icon: 'bi-box-seam',
        title: 'Productos y categorías',
        description: 'Crea y organiza productos por categorías para mantener el catálogo del negocio claro y fácil de consultar.'
      },
      {
        icon: 'bi-clipboard-data',
        title: 'Inventario y stock',
        description: 'Consulta y actualiza las cantidades disponibles para tener una referencia del stock del comercio.'
      },
      {
        icon: 'bi-cart-check',
        title: 'Ventas y comprobantes',
        description: 'Registra las operaciones de venta y genera comprobantes asociados a ellas.'
      },
      {
        icon: 'bi-people',
        title: 'Clientes y fiados',
        description: 'Mantén los datos de clientes y consulta los saldos pendientes registrados.'
      },
      {
        icon: 'bi-bar-chart',
        title: 'Reportes del negocio',
        description: 'Revisa información de ventas y clientes frecuentes para entender la actividad del negocio.'
      },
      {
        icon: 'bi-receipt',
        title: 'Facturación electrónica',
        description: 'Posibilidad de integrar facturación electrónica de acuerdo con las necesidades de tu negocio.',
        planned: true
      },
      {
        icon: 'bi-database-check',
        title: 'Copias de seguridad',
        description: 'Administra copias de seguridad de la información del negocio desde una sección dedicada.'
      }
    ]
  }
];

export function getSoftwareBySlug(slug) {
  return softwareCatalog.find((software) => software.slug === slug);
}
