import {Link,useParams,useSearchParams} from 'react-router-dom';
import {useApp} from '../../context/App';
import Card from '../../components/Card';
export default function Explorar(){
  const {items,favs}=useApp(), {tipo}=useParams(), [q]=useSearchParams();
  if(!items) return <p>Cargando…</p>;
  const ver=items.filter(p=>p.name.toLowerCase().includes((q.get('q')||'').toLowerCase()));
  return <>
    <h1>Explorar sitios</h1>
    
    {!ver.length&&<p>No hay proyectos aquí todavía.</p>}
    {items[0]?.demo&&<p>Mostrando proyectos de ejemplo.</p>}
    <div className="rejilla">{ver.map(p=><Card key={p.id} p={p}/>)}</div>
  </>;
}
