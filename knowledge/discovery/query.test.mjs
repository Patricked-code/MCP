import {test} from "node:test";
import assert from "node:assert/strict";
import {loadBundle,views,search,impact,runtime} from "./query.mjs";
const b=loadBundle(),a=b["ARCHITECTURE_INDEX.json"],c=b["CAPABILITY_INDEX.json"];
test("all modules and tool graph chunks covered",()=>{const v=views(b);assert.equal(v.graphs.flatMap(g=>g.paths??[]).length,a.modules.length);assert.equal(v.tools.length,c.profiles.reduce((n,p)=>n+Math.ceil(p.tools.length/40),0));});
test("source search and impact",()=>{assert.ok(search(b,"ping").tools.some(t=>t.name==="ping"));assert.ok(impact(b,[a.modules[0]]).modules.some(x=>x.path===a.modules[0]));});
test("missing runtime fails closed",()=>assert.equal(runtime(b,{}).status,"UNKNOWN"));
test("runtime exact evidence and contract mismatch",()=>{const p=c.profiles.find(p=>p.profile==="http"),h=p&&a.sourceCommit,now=Date.now();assert.ok(p);const inv={source:{githubHead:h,runtimeRevision:h,catalogueDigest:p.catalogueDigest},liveState:{freshness:"CURRENT",generatedAt:new Date(now).toISOString(),maxAgeSeconds:60,github:{head:h},runtime:{status:"CURRENT",revision:h},capabilities:{status:"CURRENT",catalogueDigest:p.catalogueDigest,registeredToolCount:p.tools.length,tools:p.tools.map(t=>({...t}))}}};assert.equal(runtime(b,inv,now).status,"ALIGNED");inv.liveState.capabilities.tools[0].contractDigest="0".repeat(64);assert.equal(runtime(b,inv,now).status,"DIFFERENCES");assert.equal(runtime(b,inv,now+61000).status,"UNKNOWN");});
