import {useState} from 'react';
import {Link,useParams} from 'react-router-dom';
import {Globe,Key,Heart,Headphones} from 'lucide-react';
import Grafica from '../../components/Grafica';
import {useApp} from '../../context/App';
export default function Dashboard(){
  const {items,favs}=useApp();
  return <><h1>Resumen General</h1><p>Vista general de tus proyectos y actividad. Cifras de ejemplo, salvo favoritos.</p>
  <div className="cols4">{[['Sitios Activos',3,Globe,'/compras'],['Licencias Compradas',5,Key,'/compras'],['Favoritos Guardados',favs.length,Heart,'/favoritos'],['Tickets Abiertos',1,Headphones,'/soporte']].map(([t,n,I,u])=><Link to={u} className="caja2" key={t}><I size={18} color="var(--ambar)"/> {t}<b>{n}</b></Link>)}</div>
  <div className="dos"><div className="caja2"><h3>Actividad y Despliegues</h3><Grafica/></div>
  <div className="caja2"><h3>Acciones Rápidas</h3>{[['Adquirir Licencia','/catalogo'],['Explorar Plantillas','/plantillas'],['Contactar Soporte','/soporte'],['Crear Proyecto','/crear']].map(([t,u])=><Link className="borde" key={u} to={u}>{t}</Link>)}</div></div>
  <div className="caja2"><h3>Mis Proyectos Recientes</h3>{items?.slice(0,3).map((p,k)=><div className="linea" key={p.id}>{p.img&&<img src={p.img} alt=""/>}<span>{p.name}</span><em className={'estado e'+k}>{['En producción','En revisión','Configurando'][k]}</em><Link className="borde" to={'/proyecto/'+p.slug}>Ver sitio</Link></div>)}</div></>;
}
