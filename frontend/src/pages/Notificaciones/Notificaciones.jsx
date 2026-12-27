import {useState} from 'react';
import {Link} from 'react-router-dom';
import {Rocket,MessageCircle,Tag,ShieldCheck,CheckCheck} from 'lucide-react';
const N=[[1,Rocket,'#e8805a','Actualización disponible','CORE tiene una nueva versión.','hace 10 min','/compras'],
[2,MessageCircle,'#6ea8fe','Soporte respondió tu ticket','Revisa el ticket #TK-3042.','hace 1 hora','/soporte'],
[3,Tag,'#6fd3b0','Nuevas plantillas','Explora lo último del catálogo.','ayer','/plantillas'],
[4,ShieldCheck,'#b79cff','Protege tu cuenta','Revisa los datos de tu perfil.','hace 3 días','/cuenta']];
export default function Notificaciones(){
  const [leidas,setLeidas]=useState([]), [solo,setSolo]=useState(false);
  const ver=N.filter(n=>!solo||!leidas.includes(n[0]));
  return <><div className="cabeza"><div><h1>Notificaciones</h1><p>{N.length-leidas.length} sin leer · datos de ejemplo</p></div><button className="boton" onClick={()=>setLeidas(N.map(n=>n[0]))}><CheckCheck size={15}/> Marcar todas como leídas</button></div>
  <div className="opciones"><button className={solo?'':'elegido'} onClick={()=>setSolo(false)}>Todas</button><button className={solo?'elegido':''} onClick={()=>setSolo(true)}>Sin leer</button></div>
  {!ver.length&&<div className="caja2">Estás al día.</div>}
  {ver.map(([id,I,c,t,d,h,u])=><Link key={id} to={u} onClick={()=>setLeidas([...new Set([...leidas,id])])} className={'aviso'+(leidas.includes(id)?' leido':'')} style={{'--c':c}}><span className="burbuja"><I size={20}/></span><span><b>{t}</b>{d}</span><small>{h}</small></Link>)}</>;
}
