export const softwareCatalog = [
  {
    slug: 'tienda-gestion',
    name: 'Tienda-Gestión',
    systemType: 'store',
    category: 'Inventario para comercios',
    status: 'En desarrollo',
    summary: 'Una base de gestión para tiendas, depósitos y supermercados, adaptable a las necesidades de cada negocio.',
    salesSummary: 'Organiza productos, inventario, ventas y clientes desde una experiencia clara, pensada para el ritmo de tu comercio.',
    description: 'Tienda-Gestión reúne en un solo espacio las herramientas esenciales para mantener tu comercio organizado y tomar decisiones con más claridad.',
    designReference: 'Interfaz de gestión con navegación lateral, fondo claro, tarjetas con indicadores del negocio, tablas de actividad y secciones para productos, ventas, clientes e inventario.',
    audience: 'Tiendas, depósitos y supermercados',
    adaptability: 'Una solución que puede personalizarse según las prioridades de cada negocio.',
    preview: '/DashBoard-Tienda-Gestion.png',
    gallery: [
      { src: '/DashBoard-Tienda-Gestion.png', label: 'Resumen del negocio' },
      { src: '/Inventario-Tienda-Gestion.png', label: 'Inventario' },
      { src: '/Productos-Tienda-Gestion.png', label: 'Productos' },
      { src: '/Ventas-Tienda-Gestion.png', label: 'Ventas' },
      { src: '/Clientes-Tienda-Gestion.png', label: 'Clientes' },
      { src: '/Categorias-Tienda-Gestion.png', label: 'Categorías' },
      { src: '/Comprobantes-Tienda-Gestion.png', label: 'Comprobantes' },
      { src: '/Reportes-Tienda-Gestion.png', label: 'Reportes' },
      { src: '/Copias-Tienda-Gestion.png', label: 'Copias de seguridad' },
      { src: '/Login-Tienda-Gestion.png', label: 'Inicio de sesión' }
    ],
    features: [
      {
        icon: 'bi-box-seam',
        title: 'Productos y categorías',
        description: 'Organización del catálogo de productos del negocio.'
      },
      {
        icon: 'bi-clipboard-data',
        title: 'Inventario y stock',
        description: 'Consulta y actualización de las existencias.'
      },
      {
        icon: 'bi-cart-check',
        title: 'Ventas y comprobantes',
        description: 'Registro de ventas y generación de comprobantes.'
      },
      {
        icon: 'bi-people',
        title: 'Clientes y fiados',
        description: 'Administración de clientes y sus saldos pendientes.'
      },
      {
        icon: 'bi-bar-chart',
        title: 'Reportes del negocio',
        description: 'Información para revisar ventas y clientes frecuentes.'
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
        description: 'Pantalla para administrar respaldos de la información.'
      }
    ]
  }
];

export function getSoftwareBySlug(slug) {
  return softwareCatalog.find((software) => software.slug === slug);
}
