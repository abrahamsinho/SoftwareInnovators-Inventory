import {createContext,useContext,useEffect,useState} from 'react';
import {api} from '../services/api';
import {DEMO} from '../services/demo';
const Ctx=createContext();
export const useApp=()=>useContext(Ctx);
const slug=t=>t.split(' - ')[0].toLowerCase().replace(/[^a-z0-9]+/g,'-');
const locales=()=>{try{return JSON.parse(localStorage.getItem('favs'))||[]}catch{return []}};
export function AppProvider({children}){
  const [usuario,setUsuario]=useState(null);
  const [items,setItems]=useState(null);
  const [favs,setFavs]=useState(locales);
  useEffect(()=>{
    api('/auth/me').then(r=>setUsuario(r.data.user)).catch(()=>{});
    api('/projects?limit=50').then(r=>{
      if(!r.data.projects.length) throw new Error();
      setItems(r.data.projects.map(p=>({...p,tipo:p.category==='store'?'E-Commerce':'Otros',img:p.screenshots?.[0]})));
    }).catch(()=>setItems(DEMO.map(p=>({...p,slug:slug(p.name),demo:true}))));
  },[]);
  useEffect(()=>{
    if(!usuario) return setFavs(locales());
    api('/favorites').then(r=>setFavs(r.data.ids)).catch(()=>{});
  },[usuario]);
  async function alternar(p){
    const quitar=favs.includes(p.id);
    const nuevo=quitar?favs.filter(x=>x!==p.id):[...favs,p.id];
    setFavs(nuevo);
    if(usuario&&!p.demo) await api('/favorites/'+p.id,{method:quitar?'DELETE':'PUT'}).catch(()=>setFavs(favs));
    else try{localStorage.setItem('favs',JSON.stringify(nuevo))}catch{}
  }
  return <Ctx.Provider value={{usuario,setUsuario,items,favs,alternar}}>{children}</Ctx.Provider>;
}
