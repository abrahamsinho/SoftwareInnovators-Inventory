import {useState} from 'react';
import {Link,useParams} from 'react-router-dom';
import {useApp} from '../../context/App';
const T=[['#TK-3042 · Error en pasarela de pago (AURA)','Respondido','Alta','hace 15 min'],['#TK-2981 · Error 500 al instalar base de datos','En proceso','Media','hace 2 horas'],['#TK-2915 · Consulta sobre licencia multi-sitio','Resuelto','Baja','ayer']];
export default function Soporte(){
  const [msgs,setMsgs]=useState(['Hola, ¿pudiste probar la clave de API del proyecto AURA?']), [aviso,setAviso]=useState('');
  return <><h1>Centro de Soporte Técnico</h1><p>Tickets y chat de ejemplo: los mensajes todavía no se envían.</p>
  <div className="dos"><div><h3>Mis Tickets Recientes</h3>{T.map(([t,e,pr,c],k)=><div className="caja2 linea" key={t}><span>{t}<small>Actualizado {c} · Prioridad: {pr}</small></span><em className={'estado e'+[0,2,0][k]}>{e}</em></div>)}
  <form className="caja2" onSubmit={ev=>{ev.preventDefault();const m=ev.target.m.value.trim();if(m)setMsgs([...msgs,m]);ev.target.reset()}}><h3>Chat de Soporte</h3>{msgs.map((m,i)=><p key={i} className={i?'msg mio':'msg'}>{m}</p>)}<input className="campo2" name="m" placeholder="Escribe tu mensaje aquí..."/><button className="oro">Enviar</button></form></div>
  <div><h3>Recursos y Ayuda Rápida</h3>{['Guías de Software & APIs','Despliegue e Instalación','Contactar por WhatsApp','Preguntas Frecuentes'].map(t=><button className="caja2" key={t} onClick={()=>setAviso(t+': aún no disponible.')}>{t} →</button>)}<p role="status">{aviso}</p></div></div></>;
}
