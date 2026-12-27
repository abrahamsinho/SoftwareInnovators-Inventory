import {Link} from 'react-router-dom';
import {Heart,Eye,ShoppingCart} from 'lucide-react';
import {useApp} from '../context/App';
export default function Card({p}){
  const {favs,alternar}=useApp();
  const si=favs.includes(p.id), url='/proyecto/'+p.slug;
  return <article>
    <span className="etiqueta">{p.tipo}</span><Link to={url}>{p.img?<img src={p.img} alt={p.name}/>:<div className="vacio">{p.name}</div>}</Link>
    <div className="info"><h3>{p.name}</h3><div className="pie">
      <button className="corazon" aria-label="Favorito" aria-pressed={si} onClick={()=>alternar(p)}><Heart size={16} fill={si?'currentColor':'none'}/></button>
      <span>{p.precio?`Desde $${p.precio} / Licencia`:p.nota&&'★ '+p.nota}</span>
      <Link className="borde" to={url}><Eye size={14}/> Vista Previa</Link>
      <Link className="oro" to={url+'/comprar'}><ShoppingCart size={14}/> Elegir / Comprar</Link>
    </div></div>
  </article>;
}
