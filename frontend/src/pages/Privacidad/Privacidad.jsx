import {ShieldCheck} from 'lucide-react';
import Pantalla from '../../components/Pantalla';
export default function Privacidad(){
  return <Pantalla I={ShieldCheck} color="#6fd3b0" titulo="Política de privacidad" texto="El texto legal está pendiente de redactar." puntos={[['Datos', 'Qué se guarda'], ['Uso', 'Para qué'], ['Control', 'Tus derechos']]} accion="Ver términos" ir="/terminos" volver="/login"/>;
}
