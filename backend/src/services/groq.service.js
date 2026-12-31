async function askGroq(messages, options = {}) {
  if (!process.env.GROQ_API_KEY) { const e=new Error('GROQ_API_KEY no está configurada'); e.statusCode=503; throw e; }
  const model = options.model || process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
  const controller=new AbortController();const timeoutMs=Math.max(5000,Number(process.env.GROQ_TIMEOUT_MS)||45000);const timer=setTimeout(()=>controller.abort(),timeoutMs);
  try {
    const response=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${process.env.GROQ_API_KEY}`},body:JSON.stringify({model,messages,temperature:0.4,max_tokens:5000}),signal:controller.signal});
    const data=await response.json().catch(()=>({}));
    if(!response.ok){const e=new Error(data.error?.message||'Error al comunicarse con Groq');e.statusCode=response.status===429?429:502;throw e;}
    const answer=data.choices?.[0]?.message?.content;if(typeof answer!=='string'||!answer.trim()){const e=new Error('La IA devolvió una respuesta vacía');e.statusCode=502;throw e;}return answer;
  } catch(e) { if(e.name==='AbortError'){const err=new Error('La solicitud a la IA superó el tiempo máximo de espera');err.statusCode=504;throw err;}throw e; }
  finally { clearTimeout(timer); }
}
module.exports={askGroq};
