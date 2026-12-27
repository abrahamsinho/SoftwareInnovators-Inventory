import {Settings} from 'lucide-react';
import Pantalla from '../../components/Pantalla';
export default function Configuracion(){
  return <Pantalla I={Settings} color="#e8b565" titulo="Configuración" texto="Los ajustes de tu cuenta estarán disponibles pronto." puntos={[['Perfil','Nombre y correo'],['Seguridad','Contraseña'],['Avisos','Notificaciones']]} accion="Ver mi cuenta" ir="/cuenta" volver="/dashboard"/>;
}
