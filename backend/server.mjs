import http from "node:http";
import {Readable} from "node:stream";
import {createConnectedHandler} from "./connect.mjs";
const handle=createConnectedHandler(process.env);
const origin=new URL(process.env.AX_WEB_ORIGIN).origin;
if(!origin.startsWith("https://"))throw Error("HTTPS frontend required");
const server=http.createServer(async(req,res)=>{
 const send=(status,data)=>{res.writeHead(status,{"Content-Type":"application/json","Cache-Control":"no-store"});res.end(JSON.stringify(data));};
 try{
  if(req.headers.origin===origin){res.setHeader("Access-Control-Allow-Origin",origin);res.setHeader("Vary","Origin");}
  else if(req.headers.origin)return send(403,{error:"Origen no autorizado"});
  if(req.url==="/health"&&req.method==="GET")return send(200,{status:"ok"});
  if(req.url!=="/api/ai")return send(404,{error:"No encontrado"});
  if(req.method==="OPTIONS"){res.writeHead(204,{"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Authorization, Content-Type","Access-Control-Max-Age":"600"});return res.end();}
  const request=new Request("https://ax.internal/api/ai",{method:req.method,headers:req.headers,...(["GET","HEAD"].includes(req.method)?{}:{body:Readable.toWeb(req),duplex:"half"})});
  const response=await handle(request);
  res.writeHead(response.status,Object.fromEntries(response.headers));
  res.end(await response.text());
 }catch{if(!res.headersSent)send(503,{error:"Servicio no disponible"});else res.end();}
});
server.requestTimeout=30000;
server.headersTimeout=10000;
server.listen(Number(process.env.PORT||8080),"0.0.0.0");
