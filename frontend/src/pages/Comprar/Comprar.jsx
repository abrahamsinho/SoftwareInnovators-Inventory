import {useState} from 'react';
import {Link,useParams} from 'react-router-dom';
import {useApp} from '../../context/App';
export default function Comprar(){
  const {slug}=useParams(), {items}=useApp(), [aviso,setAviso]=useState(''), [metodo,setMetodo]=useState('Tarjeta');
  const p=items?.find(x=>x.slug===slug);
  if(!p) return <p>Cargando…</p>;
  const total=p.precio?`$${p.precio}.00 USD`:'Por definir';
  return <div className="suelta"><header><b>Checkout · Pago</b><Link className="boton suave" to={'/proyecto/'+slug}>← Volver</Link></header>
  <div className="dos"><form onSubmit={e=>{e.preventDefault();setAviso('Los pagos aún no están conectados. No se hizo ningún cobro.')}}><h1>Completa tu Compra</h1>
  <div className="opciones">{['Tarjeta','PayPal','Apple / Google Pay','Cripto'].map(m=><button type="button" key={m} className={m===metodo?'elegido':''} onClick={()=>setMetodo(m)}>{m}</button>)}</div>
  {metodo==='Tarjeta'&&<>{['Nombre en la tarjeta','Número de tarjeta','Expiración (MM/AA)','CVC'].map(t=><label key={t}>{t}<input className="campo2" disabled placeholder="Lo mostrará la pasarela de pago"/></label>)}</>}
  <label>Correo de entrega<input className="campo2" type="email" required/></label><button className="oro">PAGAR {total}</button><p role="status">{aviso}</p></form>
  <div className="caja2"><h3>Resumen del Pedido</h3><p>{p.name}</p><b>Total: {total}</b></div></div></div>;
}
