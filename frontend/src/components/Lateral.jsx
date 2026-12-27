import {Link,NavLink} from 'react-router-dom';
import {Home,Compass,LayoutTemplate,ShoppingCart,Heart,Headphones,User,BarChart3,Building2,Bot,Settings,Zap} from 'lucide-react';
import {useApp} from '../context/App';
import Logo from './Logo';
import './lateral.css';
export default function Lateral({salir}){
  const {usuario,items,favs}=useApp();
  const n=t=>items?.filter(p=>p.tipo===t).length??0;
  const enlace=([to,t,I,marca,clase])=><NavLink key={to} to={to}><I size={17}/>{t}{marca!==undefined&&<span className={'marca '+(clase||'')}>{marca}</span>}</NavLink>;
  return <aside className="lateral">
    <Link to="/dashboard"><Logo/></Link>
    <div className="tarjeta"><b><User size={16}/> {usuario?.name||'Explorando como Invitado'}</b>
      <small>{usuario?usuario.email:'Modo catálogo activo • Guardar progreso'}</small>
      {!usuario&&<Link className="borde" to="/registro">Registrarse</Link>}</div>
    <nav>{[['/dashboard','Dashboard',Home,'','punto'],['/explorar','Explorar Sitios',Compass,'Nuevo','nuevo'],['/plantillas','Plantillas & Software',LayoutTemplate,items?.length],['/compras','Mis Compras',ShoppingCart],['/favoritos','Favoritos',Heart,favs.length],['/soporte','Soporte Técnico',Headphones,'','punto verde']].map(enlace)}</nav>
    <h4>CATEGORÍAS RÁPIDAS</h4>
    <nav>{[['E-Commerce','E-Commerce',ShoppingCart],['SaaS & Apps','SaaS & Dashboards',BarChart3],['Sitios Corporativos','Sitios Corporativos',Building2],['Sistemas IA','Aplicaciones IA',Bot]].map(([tipo,t,I])=>enlace(['/categoria/'+encodeURIComponent(tipo),t,I,n(tipo)]))}</nav>
    <div className="abajo">
      <nav>{enlace(['/configuracion','Configuración',Settings])}</nav>
      {usuario?<button className="borde" onClick={salir}>Cerrar sesión</button>:<>
        <Link className="promo" to="/registro"><Zap size={18}/><span>Crea una cuenta hoy y obtén <b>15% desc.</b> en tu primer software</span></Link>
        <Link className="borde" to="/login">Iniciar sesión</Link></>}
    </div>
  </aside>;
}
