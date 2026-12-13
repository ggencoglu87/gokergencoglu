import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { allowRequest,sendNotification,verifyTurnstile } from "@/lib/security";
import { inquirySchema } from "@/lib/validation";
export async function POST(req:NextRequest){
  if(req.headers.get("origin")!==new URL(req.url).origin)return NextResponse.json({error:"Invalid origin"},{status:403});
  const forwarded=req.headers.get("x-forwarded-for")?.split(",");const ip=req.headers.get("cf-connecting-ip")||req.headers.get("x-real-ip")?.trim()||forwarded?.at(-1)?.trim()||"unknown";
  try{
    const contentLength=Number(req.headers.get("content-length")||0);if(Number.isFinite(contentLength)&&contentLength>12000)return NextResponse.json({error:"Request too large"},{status:413});
    if(!await allowRequest(`inquiry:${ip}`,5,60*60*1000))return NextResponse.json({error:"Too many requests"},{status:429});
    const body=await req.text();if(body.length>12000)return NextResponse.json({error:"Request too large"},{status:413});const raw=JSON.parse(body) as Record<string,unknown>;if(typeof raw.website==="string"&&raw.website)return NextResponse.json({ok:true});
    const data=inquirySchema.parse(raw);if(!await verifyTurnstile(data.turnstileToken,ip))return NextResponse.json({error:"Verification failed"},{status:400});
    const inquiry=await db.inquiry.create({data:{type:data.type,name:data.name,email:data.email,company:data.company||null,message:data.message,preferredTime:data.preferredTime||null,timezone:data.timezone||null,locale:data.locale}});
    try{await sendNotification(`New ${data.type.replaceAll("_"," ")} inquiry`,`${data.name} <${data.email}>${data.company?` · ${data.company}`:""}${data.preferredTime?`\nPreferred meeting time: ${data.preferredTime} ${data.timezone}`:""}\n\n${data.message}\n\nReference: ${inquiry.id}`);}catch(error){console.error("Notification failed",error);}
    return NextResponse.json({ok:true},{status:201});
  }catch(error){if(error instanceof SyntaxError||error instanceof Error&&error.name==="ZodError")return NextResponse.json({error:"Invalid form data"},{status:400});console.error("Inquiry submission failed",error);return NextResponse.json({error:"Unable to save inquiry"},{status:503});}
}

