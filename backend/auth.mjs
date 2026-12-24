// Server-side Supabase session verification. Never trust a client-supplied user ID.
export function createAuthenticator({url,publicKey,fetchImpl=fetch}){
 const base=new URL(url);
 if(base.protocol!=="https:"||!publicKey)throw Error("Invalid auth configuration");
 return async function authenticate(request){
  const header=request.headers.get("authorization")||"";
  if(!/^Bearer [^\s]+$/i.test(header)||header.length>8192)return null;
  const response=await fetchImpl(new URL("/auth/v1/user",base),{
   headers:{apikey:publicKey,Authorization:header},
   signal:AbortSignal.timeout(10000)
  });
  if(response.status===401||response.status===403)return null;
  if(!response.ok)throw Error("Auth unavailable");
  const user=await response.json();
  if(typeof user.id!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(user.id))return null;
  return {id:user.id};
 };
}
