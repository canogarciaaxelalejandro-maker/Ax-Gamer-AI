import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {Script} from "node:vm";
import {spawnSync} from "node:child_process";
for(const page of ["index.html","developer.html","account.html","profile.html"]){
 test(page+" inline scripts and local links",()=>{
 const html=readFileSync(new URL("../"+page,import.meta.url),"utf8");
 assert.match(html,/<meta[^>]+name="viewport"/i);
 for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
 if(/type="module"/i.test(match[1])){const check=spawnSync(process.execPath,["--input-type=module","--check"],{input:match[2],encoding:"utf8"});assert.equal(check.status,0,check.stderr);}
 else new Script(match[2],{filename:page});
 }
 for(const match of html.matchAll(/href="([\w-]+\.html)"/g))assert.ok(existsSync(new URL("../"+match[1],import.meta.url)),match[1]);
 });
}
