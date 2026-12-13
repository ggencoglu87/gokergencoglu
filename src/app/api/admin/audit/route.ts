import {NextResponse} from "next/server";
import {db} from "@/lib/db";
import {isAdmin,unauthorized} from "@/lib/auth";
export async function GET(){if(!await isAdmin())return unauthorized();return NextResponse.json({events:await db.adminAudit.findMany({orderBy:{createdAt:"desc"},take:250,select:{id:true,actor:true,action:true,entity:true,entityId:true,createdAt:true}})})}
