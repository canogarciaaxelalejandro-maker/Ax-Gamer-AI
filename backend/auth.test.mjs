import test from "node:test";
import assert from "node:assert/strict";
import {createAuthenticator} from "./auth.mjs";
const id="12345678-1234-1234-1234-123456789abc";
function setup(status=200,user={id}){
 let calls=0;
 const auth=createAuthenticator({url:"https://example.test",publicKey:"test",fetchImpl:async(url,options)=>{calls++;assert.equal(url.pathname,"/auth/v1/user");assert.equal(options.headers.Authorization,"Bearer test-token");return new Response(JSON.stringify(user),{status});}});
 return {auth,calls:()=>calls};
}
const request=(authorization)=>new Request("https://example.test",{headers:authorization?{authorization}:{}});
test("missing token rejected locally",async()=>{const s=setup();assert.equal(await s.auth(request()),null);assert.equal(s.calls(),0);});
test("malformed token rejected locally",async()=>{const s=setup();assert.equal(await s.auth(request("Basic test-token")),null);assert.equal(s.calls(),0);});
test("verified user accepted",async()=>{const s=setup();assert.deepEqual(await s.auth(request("Bearer test-token")),{id});assert.equal(s.calls(),1);});
test("expired or invalid session rejected",async()=>{const s=setup(401);assert.equal(await s.auth(request("Bearer test-token")),null);});
test("invalid user id rejected",async()=>{const s=setup(200,{id:"fake"});assert.equal(await s.auth(request("Bearer test-token")),null);});
test("auth service outage fails closed",async()=>{const s=setup(503);await assert.rejects(s.auth(request("Bearer test-token")));});
