import {useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {Key,Copy,Search} from 'lucide-react';
const C=[['AURA - E-Commerce de Moda & Retail',49,'LIC-AURA-9823-X981','12 Dic 2026',1,'Licencia Comercial de por vida · v2.4.1','Tarjeta bancaria'],
['CIMEN - Sistema de Gestión & Dashboard',89,'LIC-CIMEN-4412-PS04','28 Nov 2026',2,'Licencia de Desarrollador · v1.8.2','PayPal'],
['CORE - ERP & Finanzas para PYMEs',129,'LIC-CORE-2291-K112','15 Oct 2026',6,'Licencia Comercial · v3.0.5 · Actualización disponible','Tarjeta bancaria']];
const TABS=[['','Todas las compras'],['Activas','Activas'],['Facturas','Facturas y Recibos'],['Actualizaciones','Actualizaciones disponibles']];
export default function Compras(){
  const [q,setQ]=useState(''), [aviso,setAviso]=useState(''), [viejas,setViejas]=useState(false), [url]=useSearchParams();
  const f=url.get('f')||'';
  let ver=C.filter(c=>c[0].toLowerCase().includes(q.toLowerCase())&&(f!=='Actualizaciones'||c[5].includes('Actualización')));
  if(viejas) ver=[...ver].reverse();
  const no=t=>setAviso(t+': aún no disponible.');
  return <><h1>Mis Compras y Licencias</h1><p>Gestiona tus soluciones de software adquiridas, descarga el código fuente y accede a tus licencias activas. (Datos de ejemplo)</p>
  <div className="resumen">{[['Total Compras','3 Soluciones'],['Licencias Activas','3'],['Última Compra','12 Dic 2026']].map(([t,n])=><div className="caja2" key={t}>{t}<b>{n}</b></div>)}</div>
  <div className="pestanas">{TABS.map(([v,t])=><Link key={t} className={f===v?'activa':''} to={v?'?f='+v:'?'}>{t}</Link>)}
    <label className="filtro"><Search size={14}/><input placeholder="Filtrar por nombre..." value={q} onChange={e=>setQ(e.target.value)}/></label>
    <select aria-label="Ordenar" onChange={e=>setViejas(e.target.value==='a')}><option value="r">Recientes</option><option value="a">Antiguas</option></select></div>
  <p role="status">{aviso}</p>
  {ver.map(([n,p,lic,fecha,i,tipo,pago])=><div className="compra" key={lic}>
    <img src={`/demo${i}.jpg`} alt=""/>
    <div><h3>{n}</h3><small>{tipo}</small><button className="borde" onClick={()=>navigator.clipboard.writeText(lic).then(()=>setAviso('Licencia copiada.'))}><Key size={13} color="var(--ambar)"/> {lic} <Copy size={13}/></button><small>{fecha} · {pago}</small></div>
    <div className="precio"><b>${p} USD</b><em className="estado e1">● Licencia Activa</em></div>
    <div className="acciones"><button className="oro" onClick={()=>no('Descarga')}>Descargar Código (.zip)</button><button className="borde" onClick={()=>no('Factura')}>Ver Factura</button><button className="borde" onClick={()=>no('Sitio')}>Ir al Sitio</button></div>
  </div>)}</>;
}
