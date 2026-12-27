import {useState} from 'react';
import {api} from '../../services/api';
import './login.css';

export default function Login({onEntrar}){
  const [visible,setVisible]=useState(false);
  const [aviso,setAviso]=useState('');
  async function entrar(e){
    e.preventDefault();
    const f=e.currentTarget;
    if(!f.correo.validity.valid||!f.correo.value) return setAviso('Escribe un correo válido.');
    if(!f.clave.value) return setAviso('Escribe tu contraseña.');
    setAviso('Ingresando…');
    try{
      const r=await api('/auth/login',{method:'POST',body:JSON.stringify({email:f.correo.value,password:f.clave.value})});
      onEntrar(r.data.user);
    }catch(err){setAviso(err.message);}
  }
  return (<div className="login">
<section className="marca">
  <div style={{display:'flex',flexDirection:'column',alignItems:'center'}}>
    <svg width="54" height="56" viewBox="0 0 54 56" fill="none" strokeWidth="3" strokeLinejoin="round" aria-hidden="true"><path d="M3 36 27 50l24-14" stroke="#a9552f"/><path d="M3 26 27 40l24-14" stroke="#8a6535"/><path d="M27 3 51 17 27 31 3 17Z" stroke="#e0a75c"/></svg>
    <h1>Solo Technology Inventory</h1>
    <h2>Encuentra el software que tu negocio necesita.</h2>
    <p>Explora nuestro catálogo de plataformas web, sistemas a medida, SaaS y herramientas digitales listas para implementar.</p>
  </div>
  <img className="arte" src="/arte.jpg" alt="Paneles de distintas soluciones de software" />
  <ul className="datos"><li>★ +1,200 soluciones de software disponibles</li><li>Soporte 24/7</li><li>Implementación inmediata</li></ul>
</section>
<main>
  <div className="registro">¿No tienes una cuenta? <a href="#registro" onClick={e=>{e.preventDefault();setAviso('El registro aún no tiene pantalla.')}}>REGÍSTRATE</a></div>
  <div className="caja">
    <header>
      <p className="sobre">ACCESO A LA PLATAFORMA</p>
      <h2>Bienvenido de nuevo</h2>
      <p>Inicia sesión para gestionar tus proyectos, compras y licencias de software.</p>
    </header>
    <form id="login" onSubmit={entrar} noValidate>
      <div className="fila"><label htmlFor="correo">Correo electrónico</label></div>
      <div className="campo"><span aria-hidden="true">✉</span><input id="correo" name="correo" type="email" placeholder="tu@empresa.com" autoComplete="email" /></div>
      <div className="fila"><label htmlFor="clave">Contraseña</label><a href="#recuperar">¿Olvidaste tu contraseña?</a></div>
      <div className="campo"><input id="clave" name="clave" type={visible?'text':'password'} placeholder="••••••••••••" autoComplete="current-password" /><button type="button" id="ver" onClick={()=>setVisible(!visible)} aria-pressed={visible}>{visible?'Ocultar':'Mostrar'}</button></div>
      <button className="entrar">INICIAR SESIÓN</button>
      <p id="aviso" role="alert">{aviso}</p>
    </form>
    <div className="o">o continúa con</div>
    <div className="social">
      <button type="button" onClick={()=>setAviso('El acceso con Google aún no está disponible.')}><img src="/google.jpg" alt="" />Continuar con Google</button>
      <button type="button" onClick={()=>setAviso('El acceso con GitHub aún no está disponible.')}><img src="/github.jpg" alt="" />Continuar con GitHub</button>
    </div>
    <a className="invitado" href="#catalogo">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6M16 5a3 3 0 0 1 0 6M18 14c2.5.7 3.5 3 3.5 6"/></svg>
      <span><strong>EXPLORAR COMO INVITADO (Sin sesión)</strong><small>Ver catálogo y productos disponibles de inmediato</small></span>
    </a>
  </div>
  <footer><a href="#terminos">Términos de servicio</a><a href="#privacidad">Política de privacidad</a><a href="#soporte">Soporte técnico</a></footer>
</main>
</div>);
}
