import {LogIn} from 'lucide-react';
import Pantalla from '../../components/Pantalla';
export default function GitHub(){
  return <Pantalla I={LogIn} color="#b79cff" titulo="Acceso con GitHub" texto="Estamos preparando este acceso. Usa tu correo por ahora." puntos={[['Favoritos', 'Guarda tus proyectos'], ['Solicitudes', 'Pide software a tu medida'], ['Compra', 'Disponible pronto']]} accion="Registrarme con correo" ir="/registro" volver="/login"/>;
}
