import { NextRequest,NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { currentAdmin,isAdmin,sameOrigin,unauthorized } from "@/lib/auth";
import { copy } from "@/lib/copy";
import {recordAudit,requestIp} from "@/lib/audit";
const fields=["headline","intro","sectionTitle","sectionText","workTitle","workText","ctaTitle","ctaText"] as const;
const keys=["en","tr"].flatMap(locale=>fields.map(field=>`home.${field}.${locale}`));
const schema=z.object({key:z.enum(keys as [string,...string[]]),value:z.string().max(1200)});
export async function GET(){if(!await isAdmin())return unauthorized();const defaults=["en","tr"].flatMap(locale=>fields.map(field=>({key:`home.${field}.${locale}`,value:copy[locale as keyof typeof copy][field as keyof typeof copy.en]})));const saved=await db.siteContent.findMany({where:{key:{in:keys}},orderBy:{key:"asc"}});const byKey=new Map(saved.map(item=>[item.key,item]));return NextResponse.json({content:defaults.map(item=>byKey.get(item.key)||item)});}
export async function PUT(req:NextRequest){if(!await isAdmin())return unauthorized();if(!sameOrigin(req))return NextResponse.json({error:"Invalid origin"},{status:403});try{const {key,value}=schema.parse(await req.json());const row=await db.siteContent.upsert({where:{key},create:{key,value,published:true},update:{value,published:true}});const admin=await currentAdmin();void recordAudit(admin?.email||"admin","publish","site_content",key,requestIp(req)).catch(()=>{});return NextResponse.json({content:row});}catch{return NextResponse.json({error:"Invalid content"},{status:400});}}
