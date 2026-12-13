import { NextRequest,NextResponse } from "next/server";
import { z } from "zod";
import { allowRequest } from "@/lib/security";
import { clearSession,isAdmin,sameOrigin,setSession,verifyPassword } from "@/lib/auth";
const schema=z.object({email:z.email().max(254),password:z.string().min(1).max(200)});
export async function POST(req:NextRequest){
  if(!sameOrigin(req))return NextResponse.json({error:"Invalid origin"},{status:403});
  const forwarded=req.headers.get("x-forwarded-for")?.split(",");const ip=req.headers.get("cf-connecting-ip")||req.headers.get("x-real-ip")?.trim()||forwarded?.at(-1)?.trim()||"unknown";
  try{if(!await allowRequest(`admin:${ip}`,5,15*60*1000))return NextResponse.json({error:"Try again later"},{status:429});const {email,password}=schema.parse(await req.json());const valid=!!process.env.ADMIN_EMAIL&&email.toLowerCase()===process.env.ADMIN_EMAIL.toLowerCase()&&await verifyPassword(password);if(!valid)return NextResponse.json({error:"Invalid credentials"},{status:401});await setSession();return NextResponse.json({ok:true});}catch{return NextResponse.json({error:"Invalid credentials"},{status:401});}
}
export async function DELETE(req:NextRequest){if(!sameOrigin(req))return NextResponse.json({error:"Invalid origin"},{status:403});await clearSession();return NextResponse.json({ok:true});}
export async function GET(){return NextResponse.json({authenticated:await isAdmin()});}

