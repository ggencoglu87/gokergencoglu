import {createHmac} from "node:crypto";
import {db} from "@/lib/db";
export function requestIp(req:Request){const headers=req.headers;const forwarded=headers.get("x-forwarded-for")?.split(",");return headers.get("cf-connecting-ip")||headers.get("x-real-ip")?.trim()||forwarded?.at(-1)?.trim()||"unknown";}
export async function recordAudit(actor:string,action:string,entity:string,entityId?:string,ip?:string){const ipHash=ip&&process.env.AUTH_SECRET?createHmac("sha256",process.env.AUTH_SECRET).update(ip).digest("hex"):null;await db.adminAudit.create({data:{actor,action,entity,entityId,ipHash}});}
