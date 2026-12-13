import {NextResponse} from "next/server";
import {db} from "@/lib/db";
import {isAdmin,unauthorized} from "@/lib/auth";
export async function GET(){if(!await isAdmin())return unauthorized();const [inquiries,clients,projects,articles,drafts,unread, recent]=await Promise.all([db.inquiry.count(),db.client.count(),db.project.count({where:{status:"published"}}),db.article.count({where:{status:"published"}}),db.project.count({where:{status:"draft"}}),db.inquiry.count({where:{status:"new"}}),db.inquiry.findMany({orderBy:{createdAt:"desc"},take:5,select:{id:true,name:true,type:true,status:true,createdAt:true}})]);return NextResponse.json({stats:{inquiries,clients,projects,articles,drafts,unread},recent});}
