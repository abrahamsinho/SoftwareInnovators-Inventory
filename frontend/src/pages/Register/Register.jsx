import {useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {useApp} from '../../context/App';
import {api} from '../../services/api';
import '../Login/login.css';
export default function Register(){
  const [aviso,setAviso]=useState(''), ir=useNavigate(), {setUsuario}=useApp();
  async function crear(e){
    e.preventDefault();
    try{
      const r=await api('/auth/register',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(e.target)))});
      setUsuario(r.data.user);ir('/catalogo');
    }catch(err){setAviso(err.message)}
  }
  return <div className="login solo"><main><div className="caja">
    <header><h2>Crea tu cuenta</h2></header>
    <form onSubmit={crear}>
      {[['name','Nombre','text'],['email','Correo electrónico','email'],['password','Contraseña (mínimo 8)','password']].map(([n,t,tipo])=><label key={n}><div className="fila">{t}</div><div className="campo"><input name={n} type={tipo} required minLength={n==='password'?8:2}/></div></label>)}
      <button className="entrar">CREAR CUENTA</button>
      <p id="aviso" role="alert">{aviso}</p>
    </form>
    <Link className="boton suave" to="/login">Ya tengo cuenta</Link>
  </div></main></div>;
}
