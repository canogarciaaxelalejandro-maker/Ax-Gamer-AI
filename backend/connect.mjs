import {createHandler} from "./handler.mjs";
import {createAuthenticator} from "./auth.mjs";

// Server-only composition. Supply secrets through hosting environment variables.
export function createConnectedHandler(env,fetchImpl=fetch){
 const required=["SUPABASE_URL","SUPABASE_PUBLIC_KEY","SUPABASE_SERVICE_ROLE_KEY","OPENAI_API_KEY","OPENAI_MODEL"];
 for(const key of required)if(typeof env[key]!=="string"||!env[key].trim())throw Error("Missing configuration: "+key);
 const base=new URL(env.SUPABASE_URL);
 if(base.protocol!=="https:")throw Error("HTTPS required");
 const authenticate=createAuthenticator({url:base.href,publicKey:env.SUPABASE_PUBLIC_KEY,fetchImpl});
 async function reserve(userId){
  const response=await fetchImpl(new URL("/rest/v1/rpc/ax_reserve_guarded",base),{
   method:"POST",
   headers:{apikey:env.SUPABASE_SERVICE_ROLE_KEY,Authorization:"Bearer "+env.SUPABASE_SERVICE_ROLE_KEY,"Content-Type":"application/json"},
   body:JSON.stringify({p_user:userId}),
   signal:AbortSignal.timeout(10000)
  });
  if(!response.ok)throw Error("Quota unavailable");
  return (await response.json())===true;
 }
 return createHandler({authenticate,reserve,apiKey:env.OPENAI_API_KEY,model:env.OPENAI_MODEL,fetchImpl});
}
