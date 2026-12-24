import test from "node:test";
import assert from "node:assert/strict";
import { createHandler } from "./handler.mjs";

function setup({user={id:"test-user"},allowed=true,providerOK=true}={}){
 let calls=0,reservations=0;
 const handler=createHandler({
  authenticate:async()=>user,
  reserve:async()=>{reservations++;return allowed;},
  apiKey:"test-only",model:"test-model",
  fetchImpl:async()=>{calls++;return new Response(JSON.stringify({choices:[{message:{content:"Respuesta simulada"}}]}),{status:providerOK?200:503});}
 });
 const request=(body={task:"idea",prompt:"Juego de aventuras"},method="POST")=>new Request("https://example.test/api/ai",{method,headers:{"Content-Type":"application/json"},...(method==="POST"?{body:JSON.stringify(body)}:{})});
 return {handler,request,calls:()=>calls,reservations:()=>reservations};
}
test("valid request returns simulated AI response",async()=>{
 const s=setup();const r=await s.handler(s.request());assert.equal(r.status,200);assert.equal((await r.json()).text,"Respuesta simulada");assert.equal(s.calls(),1);assert.equal(s.reservations(),1);
});
test("unauthenticated request never reaches provider",async()=>{
 const s=setup({user:null});assert.equal((await s.handler(s.request())).status,401);assert.equal(s.calls(),0);assert.equal(s.reservations(),0);
});
test("exhausted quota never reaches provider",async()=>{
 const s=setup({allowed:false});assert.equal((await s.handler(s.request())).status,429);assert.equal(s.calls(),0);
});
for(const body of [{task:"unknown",prompt:"x"},{task:"idea",prompt:" "},{task:"code",prompt:"x".repeat(4001)},null]){
 test("invalid input: "+JSON.stringify(body).slice(0,60),async()=>{const s=setup();assert.equal((await s.handler(s.request(body))).status,400);assert.equal(s.calls(),0);assert.equal(s.reservations(),0);});
}
test("oversized body rejected",async()=>{const s=setup();assert.equal((await s.handler(s.request({task:"idea",prompt:"x".repeat(33000)}))).status,413);assert.equal(s.calls(),0);});
test("GET rejected",async()=>{const s=setup();assert.equal((await s.handler(s.request(undefined,"GET"))).status,405);assert.equal(s.calls(),0);});
test("provider failure sanitized",async()=>{const s=setup({providerOK:false});const r=await s.handler(s.request());assert.equal(r.status,503);assert.deepEqual(await r.json(),{error:"Servicio temporalmente no disponible"});});
