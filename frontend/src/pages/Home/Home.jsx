import {useEffect,useState} from 'react';
import {api} from '../../services/api';
import './home.css';

// Datos de ejemplo: se muestran solo si la base no tiene proyectos o la API no responde.
const DEMO=[
 ['AURA - E-Commerce de Moda & Retail','E-Commerce',{precio:49}],
 ['CIMEN - Sistema de Gestión & Dashboard','SaaS & Apps',{nota:'4.8 (89 reviews)'}],
 ['MAKERS - Agencia Creativa & Portafolio','Portafolios',{nota:'4.9 (76 reviews)'}],
 ['BITE ME - Delivery & Restaurantes','Sitios Corporativos'],
 ['HOLISTIC - Plataforma de Bienestar','SaaS & Apps'],
 ['CORE - ERP & Finanzas para PYMEs','SaaS & Apps'],
].map(([name,tipo,extra],i)=>({id:i,name,tipo,img:`/demo${i+1}.jpg`,...extra}));
const MENU=['Dashboard','Explorar Sitios','Plantillas & Software','Mis Compras','Favoritos','Soporte Técnico'];
const FILTROS=['Todos','E-Commerce','SaaS & Apps','Sitios Corporativos','Portafolios','Sistemas IA'];

export default function Home({usuario,onSalir}){
  const [items,setItems]=useState(null);
  const [demo,setDemo]=useState(false);
  const [busca,setBusca]=useState('');
  const [filtro,setFiltro]=useState('Todos');
  const [lista,setLista]=useState(false);
  const [orden,setOrden]=useState('rec');
  const [favs,setFavs]=useState([]);
  const [soloFavs,setSoloFavs]=useState(false);
  const [aviso,setAviso]=useState('');

  useEffect(()=>{
    api('/projects?limit=50').then(r=>{
      const p=r.data.projects;
      if(!p.length) throw new Error();
      setItems(p.map(x=>({id:x.id,name:x.name,tipo:x.category==='store'?'E-Commerce':'Otros',img:x.screenshots?.[0],demoUrl:x.demoUrl})));
    }).catch(()=>{setItems(DEMO);setDemo(true);});
  },[]);

  const pronto=que=>setAviso(que+' aún no está disponible.');
  const alternar=id=>setFavs(f=>f.includes(id)?f.filter(x=>x!==id):[...f,id]);
  let visibles=(items||[]).filter(p=>(filtro==='Todos'||p.tipo===filtro)&&(!soloFavs||favs.includes(p.id))&&p.name.toLowerCase().includes(busca.toLowerCase()));
  if(orden==='az') visibles=[...visibles].sort((a,b)=>a.name.localeCompare(b.name));
  const quien=usuario?usuario.name:'Invitado';

  return (<div className="home">
    <aside>
      <div className="logo"><b>❖</b> Solo Technology Inventory</div>
      <div className="sesion">{usuario?quien:'Explorando como Invitado'}<small>Dashboard · Catálogo</small></div>
      <nav>{MENU.map((m,i)=><button key={m} className={(soloFavs?i===4:i===0)?'activo':''} onClick={()=>i===4?setSoloFavs(true):i<3?setSoloFavs(false):pronto(m)}>{m}</button>)}</nav>
      <button className="borde salir" onClick={onSalir}>{usuario?'Cerrar sesión':'Modo Invitado · Iniciar sesión'}</button>
    </aside>
    <div>
      <div className="barra">
        <input type="search" aria-label="Buscar" placeholder="Buscar sitios, plantillas, SaaS, ERP..." value={busca} onChange={e=>setBusca(e.target.value)}/>
        <button className="borde" aria-label="Notificaciones" onClick={()=>pronto('Las notificaciones')}>🔔</button>
        <button className="borde" aria-pressed={soloFavs} onClick={()=>setSoloFavs(!soloFavs)}>♡ Mis Favoritos</button>
        <button className="borde" onClick={onSalir}>{usuario?quien:'Menú · Mi Cuenta'}</button>
      </div>
      <div className="barra">
        {FILTROS.map(f=><button key={f} className={'chip'+(f===filtro?' activo':'')} onClick={()=>setFiltro(f)}>{f}</button>)}
        <button className="oro crear" onClick={()=>pronto('Crear proyecto')}>+ Crear Proyecto / Consultar</button>
      </div>
      <main>
        <h1>Explora y elige tu próximo software</h1>
        <p>Selecciona una plantilla o solución web pre-desarrollada para tu negocio. Totalmente personalizable y lista para implementar.</p>
        <div className="controles">
          <button aria-pressed={!lista} onClick={()=>setLista(false)}>▦ Cuadrícula</button>
          <button aria-pressed={lista} onClick={()=>setLista(true)}>☰ Lista</button>
          <label>Ordenar por <select value={orden} onChange={e=>setOrden(e.target.value)}><option value="rec">Recomendados</option><option value="az">Nombre (A-Z)</option></select></label>
        </div>
        <p role="status">{aviso}{demo&&' Mostrando proyectos de ejemplo.'}{!items&&' Cargando…'}{items&&!visibles.length&&' No hay proyectos con ese filtro.'}</p>
        <div className={'rejilla'+(lista?' lista':'')}>
          {visibles.map(p=><article key={p.id}>
            {p.img?<img src={p.img} alt=""/>:<div className="vacio">{p.name}</div>}
            <div className="info">
              <h3>{p.name}</h3>
              <div className="pie">
                <button aria-label="Favorito" aria-pressed={favs.includes(p.id)} onClick={()=>alternar(p.id)}>{favs.includes(p.id)?'♥':'♡'}</button>
                <span>{p.precio?`Desde $${p.precio} / Licencia`:p.nota&&'★ '+p.nota}</span>
                <button className="borde" onClick={()=>p.demoUrl?window.open(p.demoUrl,'_blank','noopener'):pronto('La vista previa')}>Vista Previa</button>
                <button className="oro" onClick={()=>pronto('La compra')}>Elegir / Comprar</button>
              </div>
            </div>
          </article>)}
        </div>
      </main>
    </div>
  </div>);
}
