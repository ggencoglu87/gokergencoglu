import { NextRequest,NextResponse } from "next/server";
import { z } from "zod";
import { allowRequest } from "@/lib/security";
import { authenticateAdmin,clearSession,currentAdmin,sameOrigin,setSession } from "@/lib/auth";
import {recordAudit,requestIp} from "@/lib/audit";
const schema=z.object({email:z.email().max(254),password:z.string().min(1).max(200),totpCode:z.string().max(12).optional()});
export async function POST(req:NextRequest){
  if(!sameOrigin(req))return NextResponse.json({error:"Invalid origin"},{status:403});
  const ip=requestIp(req);
  try{if(!await allowRequest(`admin:${ip}`,5,15*60*1000))return NextResponse.json({error:"Try again later"},{status:429});const {email,password,totpCode}=schema.parse(await req.json());const identity=await authenticateAdmin(email,password,totpCode);if(!identity){void recordAudit("unknown","login_failed","auth",undefined,ip).catch(()=>{});return NextResponse.json({error:"Invalid credentials"},{status:401});}await setSession(identity);void recordAudit(identity.email,"login_succeeded","auth",undefined,ip).catch(()=>{});return NextResponse.json({ok:true,mfaEnabled:identity.mfaEnabled});}catch{return NextResponse.json({error:"Invalid credentials"},{status:401});}
}
export async function DELETE(req:NextRequest){if(!sameOrigin(req))return NextResponse.json({error:"Invalid origin"},{status:403});const account=await currentAdmin();if(account)void recordAudit(account.email,"logout","auth",undefined,requestIp(req)).catch(()=>{});await clearSession();return NextResponse.json({ok:true});}
export async function GET(){const account=await currentAdmin();return NextResponse.json({authenticated:!!account,mfaEnabled:account?.mfaEnabled??false});}
