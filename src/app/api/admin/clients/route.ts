import {NextRequest,NextResponse} from "next/server";
import {z} from "zod";
import {db} from "@/lib/db";
import {isAdmin,sameOrigin,unauthorized} from "@/lib/auth";
const createSchema=z.object({name:z.string().trim().min(2).max(120),email:z.union([z.email().max(254),z.literal("")]).optional(),company:z.string().trim().max(140).optional(),notes:z.string().trim().max(3000).optional()});
const updateSchema=z.object({id:z.string().min(1).max(30),status:z.enum(["prospect","active","closed"]),notes:z.string().max(3000).optional()});
export async function GET(){if(!await isAdmin())return unauthorized();return NextResponse.json({clients:await db.client.findMany({orderBy:{updatedAt:"desc"},take:500})});}
export async function POST(req:NextRequest){if(!await isAdmin())return unauthorized();if(!sameOrigin(req))return NextResponse.json({error:"Invalid origin"},{status:403});try{const data=createSchema.parse(await req.json());const client=await db.client.create({data:{...data,email:data.email||null}});return NextResponse.json({client},{status:201});}catch{return NextResponse.json({error:"Invalid client"},{status:400});}}
export async function PATCH(req:NextRequest){if(!await isAdmin())return unauthorized();if(!sameOrigin(req))return NextResponse.json({error:"Invalid origin"},{status:403});try{const data=updateSchema.parse(await req.json());const client=await db.client.update({where:{id:data.id},data:{status:data.status,notes:data.notes}});return NextResponse.json({client});}catch{return NextResponse.json({error:"Invalid update"},{status:400});}}
export async function DELETE(req:NextRequest){if(!await isAdmin())return unauthorized();if(!sameOrigin(req))return NextResponse.json({error:"Invalid origin"},{status:403});try{const {id}=z.object({id:z.string().min(1).max(30)}).parse(await req.json());await db.client.delete({where:{id}});return NextResponse.json({ok:true});}catch{return NextResponse.json({error:"Invalid client"},{status:400});}}

