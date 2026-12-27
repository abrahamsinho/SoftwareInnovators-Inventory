import {useState} from 'react';
import {Link,useParams} from 'react-router-dom';
import {useApp} from '../../context/App';
import Card from '../../components/Card';
export default function Plantillas(){
  const {items}=useApp(), [orden,setOrden]=useState('');
  const ver=[...(items||[])];
  if(orden) ver.sort((a,b)=>(a.precio-b.precio)*(orden==='menor'?1:-1));
  return <><h1>Plantillas & Software de Código</h1><p>Código fuente completo, arquitecturas modulares y componentes listos para desplegar en tu servidor.</p>
  <select value={orden} onChange={e=>setOrden(e.target.value)} aria-label="Ordenar"><option value="">Más vendidos</option><option value="menor">Menor precio</option><option value="mayor">Mayor precio</option></select>
  <div className="rejilla">{ver.map(p=><Card key={p.id} p={p}/>)}</div></>;
}
