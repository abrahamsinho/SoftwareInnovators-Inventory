import {Link,NavLink,Outlet,useNavigate,useSearchParams,useLocation} from 'react-router-dom';
import {Home,Compass,LayoutTemplate,ShoppingCart,Heart,Headphones,Bell,Search,User,Plus,Layers} from 'lucide-react';
import Logo from '../components/Logo';
import Lateral from '../components/Lateral';
import {useApp} from '../context/App';
import {api} from '../services/api';
import '../pages/Home/home.css';
const MENU=[['/dashboard','Dashboard',Home],['/explorar','Explorar Sitios',Compass],['/plantillas','Plantillas & Software',LayoutTemplate],['/compras','Mis Compras',ShoppingCart],['/favoritos','Favoritos',Heart],['/soporte','Soporte Técnico',Headphones]];
const CAT=['Todos','E-Commerce','SaaS & Apps','Sitios Corporativos','Portafolios','Sistemas IA'];
const PANT={compras:['Buscar entre mis compras, licencias, facturas...',['Todas','Activas','Facturas','Actualizaciones'],'Comprar más software','/catalogo'],
 favoritos:['Buscar entre tus favoritos, sitios, SaaS...',CAT.slice(0,4)],soporte:['Buscar en soporte, documentación, tickets...',CAT,'Nuevo Ticket','/soporte'],
 plantillas:['Buscar plantillas, componentes, código, APIs...',[...CAT,'Código Fuente']]};
export default function Layout(){
  const clave=useLocation().pathname.split('/')[1];
  const [hint,chips,accion='Crear Proyecto / Consultar',destino='/crear']=PANT[clave]||['Buscar sitios, plantillas, SaaS, ERP...',CAT];
  const {usuario,setUsuario}=useApp(), ir=useNavigate(), [q]=useSearchParams();
  async function salir(){
    await api('/auth/logout',{method:'POST'}).catch(()=>{});
    setUsuario(null);ir('/login');
  }
  return <div className="home">
    <Lateral salir={salir}/>
    <div>
      <div className="barra">
        <form onSubmit={e=>{e.preventDefault();ir('/explorar?q='+encodeURIComponent(e.target.q.value))}}>
          <input type="search" name="q" key={q.get('q')} defaultValue={q.get('q')||''} placeholder={hint}/>
          <button aria-label="Buscar"><Search size={16}/></button>
        </form>
        <Link className="borde" to="/notificaciones" aria-label="Notificaciones"><Bell size={15}/></Link>
        <Link className="borde" to="/favoritos"><Heart size={14}/> Mis Favoritos</Link>
        <Link className="borde" to="/cuenta"><User size={14}/> Mi Cuenta</Link>
        </div>
      <div className="barra">
        {chips.map((c,i)=>{const v=i?c:'';return <Link key={c} className={'chip'+((q.get('f')||'')===v?' activo':'')} to={v?'?f='+encodeURIComponent(v):'?'}>{c}</Link>})}
        <Link className="oro crear" to={destino}><Plus size={14}/> {accion}</Link>
      </div>
      <main><div className="entra" key={useLocation().pathname}><Outlet/></div></main>
    </div>
  </div>;
}
