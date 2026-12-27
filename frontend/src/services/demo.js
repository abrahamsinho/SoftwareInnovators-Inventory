// Proyectos de ejemplo
export const DEMO=[
 ['AURA - E-Commerce de Moda & Retail','E-Commerce',{precio:49}],
 ['CIMEN - Sistema de Gestión & Dashboard','SaaS & Apps',{precio:79,nota:'4.8 (89 reviews)'}],
 ['MAKERS - Agencia Creativa & Portafolio','Portafolios',{precio:39,nota:'4.9 (76 reviews)'}],
 ['BITE ME - Delivery & Restaurantes','Sitios Corporativos',{precio:59}],
 ['HOLISTIC - Plataforma de Bienestar','SaaS & Apps',{precio:45}],
 ['CORE - ERP & Finanzas para PYMEs','SaaS & Apps',{precio:99}],
].map(([name,tipo,extra],i)=>({id:i,name,tipo,img:`/demo${i+1}.jpg`,...extra}));
