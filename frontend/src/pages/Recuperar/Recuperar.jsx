import {KeyRound} from 'lucide-react';
import Pantalla from '../../components/Pantalla';
export default function Recuperar(){
  return <Pantalla I={KeyRound} color="#e8b565" titulo="Recupera tu acceso" texto="El cambio de contraseña estará disponible pronto." puntos={[['Seguro', 'Enlace a tu correo'], ['Rápido', 'En pocos pasos'], ['Privado', 'Solo tú lo recibes']]} accion="Crear una cuenta" ir="/registro" volver="/login"/>;
}
