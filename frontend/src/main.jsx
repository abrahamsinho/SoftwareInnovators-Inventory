import {createRoot} from 'react-dom/client';
import {BrowserRouter,Routes,Route,Navigate} from 'react-router-dom';
import {AppProvider} from './context/App';
import Layout from './layouts/Layout';
import './base.css';
import './pantallas.css';
import './estilo.css';
const P=import.meta.glob('./pages/*/*.jsx',{eager:true});
const v=n=>{const C=P[`./pages/${n}/${n}.jsx`].default;return <C/>};
const DENTRO={catalogo:'Catalogo','categoria/:tipo':'Categoria',explorar:'Explorar',plantillas:'Plantillas',favoritos:'Favoritos',dashboard:'Dashboard',configuracion:'Configuracion',compras:'Compras',soporte:'Soporte',notificaciones:'Notificaciones',cuenta:'Cuenta'};
const FUERA={'proyecto/:slug':'Proyecto','proyecto/:slug/comprar':'Comprar',crear:'Crear',login:'Login',registro:'Register',recuperar:'Recuperar','oauth/google':'Google','oauth/github':'GitHub',terminos:'Terminos',privacidad:'Privacidad','soporte-publico':'Soporte'};
createRoot(document.getElementById('root')).render(
  <BrowserRouter><AppProvider><Routes>
    {Object.entries(FUERA).map(([r,n])=><Route key={r} path={r} element={<div className="entra" key={n}>{v(n)}</div>}/>)}
    <Route element={<Layout/>}>{Object.entries(DENTRO).map(([r,n])=><Route key={r} path={r} element={v(n)}/>)}</Route>
    <Route path="*" element={<Navigate to="/login" replace/>}/>
  </Routes></AppProvider></BrowserRouter>
);
