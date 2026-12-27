import {FileText} from 'lucide-react';
import Pantalla from '../../components/Pantalla';
export default function Terminos(){
  return <Pantalla I={FileText} color="#6fd3b0" titulo="Términos de servicio" texto="El texto legal está pendiente de redactar." puntos={[['Uso', 'Condiciones de la plataforma'], ['Licencias', 'Qué puedes hacer'], ['Pagos', 'Reembolsos']]} accion="Ver privacidad" ir="/privacidad" volver="/login"/>;
}
