import {Link} from 'react-router-dom';
import {Heart,ShoppingCart,Headphones,Sparkles,UserPlus,LogIn} from 'lucide-react';
import {useApp} from '../../context/App';
export default function Cuenta(){
  const {usuario,favs}=useApp();
  return <div className="pantalla">
    <div className="portada"><span className="burbuja">{usuario?usuario.name[0].toUpperCase():<Sparkles size={34}/>}</span>
      <h1>{usuario?`Hola, ${usuario.name}`:'Estás explorando como invitado'}</h1><p>{usuario?usuario.email:'Crea tu cuenta para guardar favoritos y enviar solicitudes de proyectos.'}</p>
      {!usuario&&<div><Link className="boton" to="/registro"><UserPlus size={16}/> Crear cuenta</Link><Link className="boton suave" to="/login"><LogIn size={16}/> Iniciar sesión</Link></div>}</div>
    <div className="trio">{[[Heart,'#e8805a','Favoritos',`${favs.length} guardados`,'/favoritos'],[ShoppingCart,'#6fd3b0','Mis compras','Licencias y facturas','/compras'],[Headphones,'#6ea8fe','Soporte','Tickets y ayuda','/soporte']].map(([I,c,t,d,u])=><Link key={t} to={u} style={{'--c':c}}><I size={22}/><b>{t}</b><span>{d}</span></Link>)}</div>
  </div>;
}
