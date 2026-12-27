export async function api(ruta,opciones={}){
  const res=await fetch('/api'+ruta,{credentials:'include',headers:{'Content-Type':'application/json'},...opciones});
  const data=await res.json().catch(()=>null);
  if(!res.ok||!data) throw new Error(data?.message||'No se pudo conectar con el servidor.');
  return data;
}
