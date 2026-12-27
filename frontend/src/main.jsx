import {useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import Login from './pages/Login/Login';
import Home from './pages/Home/Home';
import {api} from './services/api';
import './base.css';

function App(){
  const [usuario,setUsuario]=useState(null);
  const [ruta,setRuta]=useState(location.hash);
  useEffect(()=>{
    const cambio=()=>setRuta(location.hash);
    addEventListener('hashchange',cambio);
    api('/auth/me').then(r=>setUsuario(r.data.user)).catch(()=>{});
    return ()=>removeEventListener('hashchange',cambio);
  },[]);
  const irCatalogo=u=>{setUsuario(u);location.hash='catalogo';};
  const salir=async()=>{
    if(usuario) await api('/auth/logout',{method:'POST'}).catch(()=>{});
    setUsuario(null);location.hash='';
  };
  return ruta==='#catalogo'?<Home usuario={usuario} onSalir={salir}/>:<Login onEntrar={irCatalogo}/>;
}
createRoot(document.getElementById('root')).render(<App/>);
