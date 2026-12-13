import {afterAll,beforeAll,describe,expect,it} from "vitest";
import {spawn,type ChildProcess} from "node:child_process";
import {hash} from "argon2";
import {db} from "./db";

const enabled=Boolean(process.env.DATABASE_URL&&process.env.RUN_INTEGRATION_TESTS==="1");
describe.skipIf(!enabled)("admin authentication and CMS integration",()=>{
 let server:ChildProcess|undefined;let cookie="";const base="http://127.0.0.1:3107";const password="A-unique-integration-password-2026!";const email="integration-admin@example.test";
 beforeAll(async()=>{
   await db.adminAccount.upsert({where:{id:"primary"},create:{id:"primary",email,passwordHash:await hash(password)},update:{email,passwordHash:await hash(password),mfaEnabled:false,totpSecretEncrypted:null,sessionVersion:{increment:1}}});
   server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","--hostname","127.0.0.1","--port","3107"],{env:{...process.env,PORT:"3107",AUTH_SECRET:"integration-auth-secret-with-at-least-32-characters",ADMIN_EMAIL:email,ADMIN_PASSWORD_HASH:await hash(password)},stdio:"ignore"});
   let ready=false;for(let i=0;i<80&&!ready;i++){try{ready=(await fetch(`${base}/api/health`)).ok}catch{}if(!ready)await new Promise(r=>setTimeout(r,400))}if(!ready)throw new Error("Next server did not become ready");
 },60000);
 afterAll(async()=>{server?.kill("SIGTERM");await db.project.deleteMany({where:{slug:{startsWith:"integration-"}}});await db.adminAccount.deleteMany({where:{email}});await db.$disconnect()});
 it("rejects invalid credentials and authenticates the administrator",async()=>{
   const bad=await fetch(`${base}/api/admin/session`,{method:"POST",headers:{Origin:base,"Content-Type":"application/json"},body:JSON.stringify({email,password:"incorrect"})});expect(bad.status).toBe(401);
   const good=await fetch(`${base}/api/admin/session`,{method:"POST",headers:{Origin:base,"Content-Type":"application/json"},body:JSON.stringify({email,password})});expect(good.status).toBe(200);cookie=good.headers.getSetCookie().map(x=>x.split(";")[0]).join("; ");expect(cookie).toContain("portfolio_admin=");
 });
 it("protects CMS routes and creates, sanitizes, publishes and deletes content",async()=>{
   const blocked=await fetch(`${base}/api/admin/cms/projects`);expect(blocked.status).toBe(401);
   const draft={slug:"integration-cms-case",titleEn:"Integration case",titleTr:"Entegrasyon vakası",summaryEn:"Test case",summaryTr:"Test vakası",bodyEn:"<p>Safe</p><script>alert(1)</script>",bodyTr:"<p>Güvenli</p>",technologies:["Test"],galleryMediaIds:[],status:"draft"};
   const created=await fetch(`${base}/api/admin/cms/projects`,{method:"POST",headers:{Origin:base,Cookie:cookie,"Content-Type":"application/json"},body:JSON.stringify(draft)});expect(created.status).toBe(201);const payload=await created.json() as {item:{id:string;bodyEn:string}};expect(payload.item.bodyEn).not.toContain("script");expect(payload.item.bodyEn).toContain("Safe");
   const published=await fetch(`${base}/api/admin/cms/projects`,{method:"PATCH",headers:{Origin:base,Cookie:cookie,"Content-Type":"application/json"},body:JSON.stringify({id:payload.item.id,status:"published"})});expect(published.status).toBe(200);
   const publicPage=await fetch(`${base}/en/projects/integration-cms-case`);expect(publicPage.status).toBe(200);
   const removed=await fetch(`${base}/api/admin/cms/projects`,{method:"DELETE",headers:{Origin:base,Cookie:cookie,"Content-Type":"application/json"},body:JSON.stringify({id:payload.item.id})});expect(removed.status).toBe(200);
 });
});
