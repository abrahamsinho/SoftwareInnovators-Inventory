import {useState} from 'react';
const D=[['Ene',60,120],['Feb',80,215],['Mar',85,180],['Abr',120,270],['May',130,345],['Jun',175,325]];
const S=[['Despliegues','#e8b565',1],['Tráfico de pruebas','#e8805a',2]];
export default function Grafica(){
  const [ocultas,setOcultas]=useState([]), [mes,setMes]=useState(5);
  return <div className="grafica">
    <div className="opciones">{S.map(([t,c,i])=><button key={t} className={ocultas.includes(i)?'':'elegido'} aria-pressed={!ocultas.includes(i)} onClick={()=>setOcultas(ocultas.includes(i)?ocultas.filter(x=>x!==i):[...ocultas,i])}><i style={{background:c}}/> {t}</button>)}</div>
    <p className="dato" aria-live="polite"><b>{D[mes][0]}</b> · {D[mes][1]} despliegues · {D[mes][2]} pruebas <small>(datos de ejemplo)</small></p>
    <div className="meses">{D.map((d,k)=><button key={d[0]} className={k===mes?'activo':''} onMouseEnter={()=>setMes(k)} onFocus={()=>setMes(k)} onClick={()=>setMes(k)}>
      <span>{S.map(([t,c,i])=><i key={t} style={{height:ocultas.includes(i)?0:d[i]/4+'%',background:c,animationDelay:k*80+'ms'}}/>)}</span>{d[0]}</button>)}</div>
  </div>;
}
