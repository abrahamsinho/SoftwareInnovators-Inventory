import {useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {useApp} from '../../context/App';
import Card from '../../components/Card';
export default function Favoritos(){
  const {items,favs}=useApp(), [sel,setSel]=useState([]), [comparar,setComparar]=useState(false), [orden,setOrden]=useState(''), [url]=useSearchParams();
  const ver=(items||[]).filter(p=>favs.includes(p.id)&&(!url.get('f')||p.tipo===url.get('f')));
  if(orden) ver.sort((a,b)=>a.precio-b.precio);
  const elegidos=ver.filter(p=>sel.includes(p.id));
  return <><div className="cabeza"><div><h1>Tus Favoritos Guardados</h1><p>Compara y elige las soluciones que más te gustaron.</p></div><label><input type="checkbox" checked={ver.length>0&&elegidos.length===ver.length} onChange={e=>setSel(e.target.checked?ver.map(p=>p.id):[])}/> Seleccionar todos</label><button className="oro" disabled={elegidos.length<2} onClick={()=>setComparar(!comparar)}>Comparar Seleccionados</button></div>
  <div className="orden">Ordenar por: <select value={orden} onChange={e=>setOrden(e.target.value)}><option value="">Recientes</option><option value="precio">Precio</option></select></div>
  {comparar&&elegidos.length>1&&<table className="caja2"><tbody>{elegidos.map(p=><tr key={p.id}><th>{p.name}</th><td>{p.tipo}</td><td>{p.precio?'$'+p.precio:'—'}</td></tr>)}</tbody></table>}
  {!ver.length&&<p>Aún no tienes favoritos.</p>}
  <div className="rejilla">{ver.map(p=><div key={p.id} className="fav"><label className="marcar"><input type="checkbox" aria-label={'Comparar '+p.name} checked={sel.includes(p.id)} onChange={()=>setSel(sel.includes(p.id)?sel.filter(x=>x!==p.id):[...sel,p.id])}/></label><Card p={p}/></div>)}</div></>;
}
