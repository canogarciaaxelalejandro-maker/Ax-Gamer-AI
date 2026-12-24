// AX Cloud: use a verified user's access token, never a service-role key in the browser.
export function createCloud({url,publicKey,getSession,fetchImpl=fetch}){
 const base=new URL(url);
 if(base.protocol!=="https:"||!publicKey||typeof getSession!=="function")throw Error("Cloud not configured");
 async function request(method,id,data){
  const session=await getSession();
  if(!session?.access_token||!session?.user?.id)throw Error("Inicia sesión");
  const endpoint=new URL("/rest/v1/ax_projects",base);
  endpoint.searchParams.set("user_id","eq."+session.user.id);
  if(id){if(!/^[0-9a-f-]{36}$/i.test(id))throw Error("Proyecto inválido");endpoint.searchParams.set("id","eq."+id);}
  endpoint.searchParams.set("select","id,title,body,created_at");
  if(method==="GET"){endpoint.searchParams.set("order","created_at.desc");endpoint.searchParams.set("limit","100");}
  const response=await fetchImpl(endpoint,{method,headers:{apikey:publicKey,Authorization:"Bearer "+session.access_token,"Content-Type":"application/json",Prefer:"return=representation"},...(data?{body:JSON.stringify(data)}:{}),signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error("No se pudo completar la operación");
  const result=await response.json();
  if(!Array.isArray(result))throw Error("Respuesta inválida");
  if(method!=="GET"&&result.length!==1)throw Error("Proyecto no disponible");
  return result;
 }
 function validate(title,body){if(typeof title!=="string"||!title.trim()||title.length>120||typeof body!=="string"||body.length>50000)throw Error("Proyecto inválido");return {title:title.trim(),body};}
 return {
  list:()=>request("GET"),
  async create(title,body){const data=validate(title,body);const session=await getSession();if(!session?.user?.id)throw Error("Inicia sesión");return (await request("POST",null,{...data,user_id:session.user.id}))[0];},
  async update(id,title,body){if(!id)throw Error("Proyecto inválido");return (await request("PATCH",id,validate(title,body)))[0];},
  async remove(id){if(!id)throw Error("Proyecto inválido");await request("DELETE",id);}
 };
}
