import {NextRequest,NextResponse} from "next/server";
import {z} from "zod";
import {db} from "@/lib/db";
import {isAdmin,sameOrigin,unauthorized,currentAdmin} from "@/lib/auth";
import {recordAudit,requestIp} from "@/lib/audit";
const schema=z.object({titleEn:z.string().max(160),titleTr:z.string().max(160),descriptionEn:z.string().max(320),descriptionTr:z.string().max(320),socialImageMediaId:z.string().max(30).nullable().optional()});
export async function GET(){if(!await isAdmin())return unauthorized();return NextResponse.json({seo:await db.pageSEO.findUnique({where:{key:"home"}})});}
export async function PUT(req:NextRequest){if(!await isAdmin())return unauthorized();if(!sameOrigin(req))return NextResponse.json({error:"Invalid origin"},{status:403});try{const data=schema.parse(await req.json());if(data.socialImageMediaId){const image=await db.mediaAsset.findUnique({where:{id:data.socialImageMediaId},select:{mimeType:true}});if(!image?.mimeType.startsWith("image/"))return NextResponse.json({error:"Social image must be an uploaded image"},{status:400})}const seo=await db.pageSEO.upsert({where:{key:"home"},create:{key:"home",...data},update:data});const admin=await currentAdmin();void recordAudit(admin?.email||"admin","update","seo","home",requestIp(req)).catch(()=>{});return NextResponse.json({seo})}catch{return NextResponse.json({error:"Invalid SEO data"},{status:400})}}
