import { NextRequest,NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { isAdmin,sameOrigin,unauthorized } from "@/lib/auth";
const schema=z.object({id:z.string().min(1).max(30),status:z.enum(["new","reviewed","archived"]).optional(),adminNotes:z.string().max(5000).optional(),quoteAmount:z.string().max(120).optional(),clientId:z.string().max(30).nullable().optional()});
export async function GET(){if(!await isAdmin())return unauthorized();const rows=await db.inquiry.findMany({orderBy:{createdAt:"desc"},take:250});return NextResponse.json({inquiries:rows});}
export async function PATCH(req:NextRequest){if(!await isAdmin())return unauthorized();if(!sameOrigin(req))return NextResponse.json({error:"Invalid origin"},{status:403});try{const {id,...data}=schema.parse(await req.json());const row=await db.inquiry.update({where:{id},data});return NextResponse.json({inquiry:row});}catch{return NextResponse.json({error:"Invalid update"},{status:400});}}
