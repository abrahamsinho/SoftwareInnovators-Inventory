import {Link} from 'react-router-dom';
import {CheckCircle2} from 'lucide-react';
export default function Pantalla({I,color,titulo,texto,puntos,accion,ir,volver='/catalogo'}){
  return <div className="pantalla" style={{'--c':color}}>
    <div className="portada"><span className="burbuja"><I size={34}/></span><h1>{titulo}</h1><p>{texto}</p>
      <div><Link className="boton" to={ir}>{accion}</Link><Link className="boton suave" to={volver}>Volver</Link></div></div>
    <div className="trio">{puntos.map(([t,d])=><div key={t}><CheckCircle2 size={20}/><b>{t}</b><span>{d}</span></div>)}</div>
  </div>;
}
