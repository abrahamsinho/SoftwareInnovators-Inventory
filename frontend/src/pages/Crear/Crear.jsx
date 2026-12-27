import {useState} from 'react';
import {Link,useParams} from 'react-router-dom';
import {useApp} from '../../context/App';
import {api} from '../../services/api';
const G={tipo:['E-Commerce','SaaS / Plataforma','ERP / Gestión','Sitio Corporativo','App Móvil'],presupuesto:['$1,000 - $3,000','$3,000 - $8,000','$8,000 - $15,000','$15,000+'],plazo:['Menos de 1 mes','1 a 2 meses','3+ meses']};
export default function Crear(){
  const {usuario}=useApp(), [aviso,setAviso]=useState('');
  async function enviar(e){
    e.preventDefault();
    if(!usuario) return setAviso('Inicia sesión para enviar tu solicitud.');
    const f=new FormData(e.target);
    try{
      await api('/requests',{method:'POST',body:JSON.stringify({name:f.get('name'),budget:f.get('presupuesto'),details:`Tipo: ${f.get('tipo')}. Plazo: ${f.get('plazo')}. Módulos: ${f.getAll('mod').join(', ')}. ${f.get('details')}`})});
      e.target.reset();setAviso('Solicitud enviada.');
    }catch(err){setAviso(err.message)}
  }
  const grupo=n=><div className="opciones">{G[n].map((o,i)=><label key={o}><input type="radio" name={n} value={o} defaultChecked={i===1}/> {o}</label>)}</div>;
  return <div className="suelta"><header><b>Nuevo Proyecto</b><Link className="boton suave" to="/dashboard">← Cancelar e ir al Dashboard</Link></header>
  <form className="caja2" onSubmit={enviar}><h1>Cuéntanos sobre tu nuevo proyecto</h1><h3>¿Qué tipo de software necesitas?</h3>{grupo('tipo')}
  <label>Nombre del Proyecto<input className="campo2" name="name" required/></label><label>Descripción de requerimientos<textarea className="campo2" name="details" rows="4" required/></label>
  <div className="opciones">{['Autenticación','Pagos','Dashboard','Notificaciones','IA','API Externa','App Móvil'].map(m=><label key={m}><input type="checkbox" name="mod" value={m}/> {m}</label>)}</div>
  <h3>Presupuesto y Plazo</h3>{grupo('presupuesto')}{grupo('plazo')}<button className="oro">ENVIAR SOLICITUD</button><p role="status">{aviso} {!usuario&&<Link className="boton" to="/login">Iniciar sesión</Link>}</p></form></div>;
}
