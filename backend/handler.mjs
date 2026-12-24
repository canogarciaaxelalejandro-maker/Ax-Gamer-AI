import { createAI } from "./ai.mjs";

// Framework-neutral handler. Inject verified authentication and durable quotas.
// Do not deploy until these dependencies and a global budget are configured.
export function createHandler({authenticate,reserve,apiKey,model,fetchImpl=fetch}){
 if(typeof authenticate!=="function"||typeof reserve!=="function")throw Error("Missing security dependencies");
 const generate=createAI({apiKey,model,fetchImpl});
 const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
 return async function handle(request){
  if(request.method!=="POST")return reply(405,{error:"Método no permitido"});
  try{
   const user=await authenticate(request);
   if(!user?.id)return reply(401,{error:"Inicia sesión"});
   if(!request.headers.get("content-type")?.startsWith("application/json"))return reply(400,{error:"Formato inválido"});
   const reader=request.body?.getReader();
   if(!reader)return reply(400,{error:"Solicitud vacía"});
   const decoder=new TextDecoder();let size=0,raw="";
   while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>32768){await reader.cancel();return reply(413,{error:"Solicitud demasiado grande"});}raw+=decoder.decode(value,{stream:true});}
   raw+=decoder.decode();
   let body;try{body=JSON.parse(raw);}catch{return reply(400,{error:"JSON inválido"});}
   if(!body||!["idea","code","debug"].includes(body.task)||typeof body.prompt!=="string"||!body.prompt.trim()||body.prompt.length>4000)return reply(400,{error:"Solicitud inválida"});
   // reserve must atomically enforce both user quota and global budget.
   if(await reserve(user.id)!==true)return reply(429,{error:"Acceso o cuota no disponible"});
   const text=await generate(body.task,body.prompt);
   return reply(200,{text});
  }catch{return reply(503,{error:"Servicio temporalmente no disponible"});}
 };
}
