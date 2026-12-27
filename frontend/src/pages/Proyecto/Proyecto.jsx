import {useState} from 'react';
import {Link,useParams} from 'react-router-dom';
import {useApp} from '../../context/App';
const L=[['Personal / Comercial',1],['Multi-sitio / Agencia',2.63],['Enterprise / Código completo',5.08]];
export default function Proyecto(){
  const {slug}=useParams(), {items,favs,alternar}=useApp(), [i,setI]=useState(0), [vista,setVista]=useState('100%'), [tab,setTab]=useState('Características');
  const p=items?.find(x=>x.slug===slug);
  if(!p) return <p>{items?'Proyecto no encontrado.':'Cargando…'}</p>;
  const precio=p.precio&&Math.round(p.precio*L[i][1]);
  return <div className="suelta"><header><Link className="boton suave" to="/catalogo">← Volver al Catálogo</Link><button className="borde" onClick={()=>alternar(p)}>{favs.includes(p.id)?'♥ En favoritos':'♡ Añadir a Favoritos'}</button></header>
  <div className="dos"><div><h1>{p.name}</h1>{p.img&&<img className="ancha" style={{width:vista}} src={p.img} alt={p.name}/>}
  <div className="opciones">{[['Escritorio','100%'],['Tablet','70%'],['Móvil','40%']].map(([t,a])=><button key={t} className={vista===a?'elegido':''} onClick={()=>setVista(a)}>{t}</button>)}</div>
  <div className="opciones">{['Características','Descripción','Reseñas'].map(t=><button key={t} className={tab===t?'elegido':''} onClick={()=>setTab(t)}>{t}</button>)}</div>
  {tab==='Descripción'&&<p>{p.description||'Proyecto de ejemplo, sin descripción todavía.'}</p>}
  {tab==='Reseñas'&&<p>Aún no hay reseñas.</p>}
  {tab==='Características'&&(p.features?.length?<ul>{p.features.map((f,k)=><li key={k}>{String(f)}</li>)}</ul>:<p>Aún no hay características registradas.</p>)}</div>
  <div className="caja2"><b>{precio?`$${precio} USD`:'Precio por definir'}</b>{precio&&L.map(([n],k)=><label key={n}><input type="radio" checked={i===k} onChange={()=>setI(k)}/> Licencia {n}</label>)}
  <Link className="oro" to={`/proyecto/${p.slug}/comprar`}>ADQUIRIR LICENCIA Y CÓDIGO</Link>{p.demoUrl&&<a className="borde" href={p.demoUrl} target="_blank" rel="noopener noreferrer">Probar Demo ↗</a>}</div></div></div>;
}
