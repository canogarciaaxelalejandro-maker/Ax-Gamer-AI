// Server-side AI adapter. No credentials in browser code.
export function createAI({apiKey,model,fetchImpl=fetch}){
 if(!apiKey||!model)throw new Error("Missing server configuration");
 const tasks={idea:"Diseña un concepto de videojuego con mecánicas y progresión.",code:"Genera código explicado e indica dónde colocarlo.",debug:"Explica el error y propone una corrección; pide contexto si falta."};
 return async function generate(task,prompt){
  if(!Object.hasOwn(tasks,task)||typeof prompt!=="string"||!prompt.trim()||prompt.length>4000)throw new Error("Invalid input");
  const response=await fetchImpl("https://api.openai.com/v1/chat/completions",{
   method:"POST",headers:{"Authorization":"Bearer "+apiKey,"Content-Type":"application/json"},
   body:JSON.stringify({model,messages:[{role:"system",content:"Eres AX GAMER IA, tutor de programación en español. No inventes resultados de pruebas. "+tasks[task]},{role:"user",content:prompt}],max_completion_tokens:1000}),
   signal:AbortSignal.timeout(25000)
  });
  if(!response.ok)throw new Error("AI provider unavailable");
  const data=await response.json();
  const text=data.choices?.[0]?.message?.content;
  if(typeof text!=="string"||!text.trim())throw new Error("Empty response");
  return text;
 };
}
// This adapter must only be called by an authenticated server route after
// atomic quota reservation. It is not a deployable public endpoint.
