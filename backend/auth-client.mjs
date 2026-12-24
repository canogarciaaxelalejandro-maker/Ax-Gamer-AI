export function createAccountClient({url,publicKey,fetchImpl=fetch}){
 const base=new URL(url);
 if(base.protocol!=="https:"||!publicKey)throw Error("Configuración inválida");
 async function call(path,body,token){
  const response=await fetchImpl(new URL("/auth/v1/"+path,base),{method:"POST",headers:{apikey:publicKey,"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{})},body:JSON.stringify(body),signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw Error("No se pudo completar la solicitud de cuenta.");
  if(response.status===204)return null;
  return response.json();
 }
 function credentials(email,password){
  if(typeof email!=="string"||!email.includes("@")||email.length>254||typeof password!=="string"||password.length<8||password.length>128)throw Error("Revisa tu correo y contraseña.");
  return {email:email.trim(),password};
 }
 return {
  signUp:(email,password)=>call("signup",credentials(email,password)),
  signIn:(email,password)=>call("token?grant_type=password",credentials(email,password)),
  refresh:(refreshToken)=>call("token?grant_type=refresh_token",{refresh_token:refreshToken}),
  signOut:(accessToken)=>call("logout",{},accessToken)
 };
}
