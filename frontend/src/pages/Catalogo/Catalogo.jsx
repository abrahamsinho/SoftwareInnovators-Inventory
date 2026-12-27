import {Link,useParams,useSearchParams} from 'react-router-dom';
import {useApp} from '../../context/App';
import Card from '../../components/Card';
export default function Catalogo(){
  const {items,favs}=useApp(), {tipo}=useParams(), [q]=useSearchParams();
  if(!items) return <p>Cargando…</p>;
  const ver=items.filter(p=>!q.get('f')||p.tipo===q.get('f'));
  return <>
    <h1>Explora y elige tu próximo software</h1>
    
    {!ver.length&&<p>No hay proyectos aquí todavía.</p>}
    {items[0]?.demo&&<p>Mostrando proyectos de ejemplo.</p>}
    <div className="rejilla">{ver.map(p=><Card key={p.id} p={p}/>)}</div>
  </>;
}
