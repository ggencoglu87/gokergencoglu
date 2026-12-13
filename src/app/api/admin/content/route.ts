import { NextRequest,NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { isAdmin,sameOrigin,unauthorized } from "@/lib/auth";
import { copy } from "@/lib/copy";
const schema=z.object({key:z.string().regex(/^[a-z][a-z0-9_.-]{1,70}$/),value:z.unknown()});
export async function GET(){if(!await isAdmin())return unauthorized();const keys=["headline","intro","sectionTitle","sectionText","workTitle","workText","ctaTitle","ctaText"];const defaults=["en","tr"].flatMap(locale=>keys.map(field=>({key:`home.${field}.${locale}`,value:copy[locale as keyof typeof copy][field as keyof typeof copy.en]})));const saved=await db.siteContent.findMany({orderBy:{key:"asc"}});const byKey=new Map(saved.map(item=>[item.key,item]));return NextResponse.json({content:defaults.map(item=>byKey.get(item.key)||item)});}
export async function PUT(req:NextRequest){if(!await isAdmin())return unauthorized();if(!sameOrigin(req))return NextResponse.json({error:"Invalid origin"},{status:403});try{const {key,value}=schema.parse(await req.json());const row=await db.siteContent.upsert({where:{key},create:{key,value:value as never},update:{value:value as never}});return NextResponse.json({content:row});}catch{return NextResponse.json({error:"Invalid content"},{status:400});}}

