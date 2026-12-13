import "server-only";
import {mkdir,readFile,unlink,writeFile} from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import {db} from "@/lib/db";

const maxImageBytes=10*1024*1024;
const maxPdfBytes=15*1024*1024;
export function mediaDirectory(){return path.resolve(process.env.MEDIA_DIR||path.join(process.cwd(),"media"));}
function safePath(storageKey:string){const root=mediaDirectory();const file=path.resolve(root,storageKey);if(!file.startsWith(root+path.sep))throw new Error("Invalid media path");return file;}
export async function storeUpload(file:File,altEn="",altTr=""){
  const name=path.basename(file.name).replace(/[\u0000-\u001f\u007f]/g,"").slice(0,160)||"upload";
  const input=Buffer.from(await file.arrayBuffer());
  let storageKey:string,mimeType:string,width:number|undefined,height:number|undefined,bytes:Buffer;
  if(file.type==="application/pdf"){
    if(input.length>maxPdfBytes||!input.subarray(0,5).equals(Buffer.from("%PDF-"))||!input.subarray(Math.max(0,input.length-2048)).includes(Buffer.from("%%EOF")))throw new Error("PDF file is invalid or exceeds 15 MB");
    storageKey=`${crypto.randomUUID()}.pdf`;mimeType="application/pdf";bytes=input;
  }else{
    if(input.length>maxImageBytes)throw new Error("Image exceeds 10 MB");
    const info=await sharp(input,{limitInputPixels:25_000_000,failOn:"error"}).metadata();
    if(!["jpeg","png","webp"].includes(info.format||""))throw new Error("Only JPEG, PNG, or WebP images are accepted");
    const image=sharp(input,{limitInputPixels:25_000_000,failOn:"error"}).rotate();
    const meta=await image.metadata();width=meta.width;height=meta.height;bytes=await image.webp({quality:84,effort:4}).toBuffer();storageKey=`${crypto.randomUUID()}.webp`;mimeType="image/webp";
  }
  const destination=safePath(storageKey);await mkdir(mediaDirectory(),{recursive:true});await writeFile(destination,bytes,{flag:"wx",mode:0o600});
  try{return await db.mediaAsset.create({data:{storageKey,originalName:name,mimeType,sizeBytes:bytes.length,width,height,altEn:altEn.slice(0,300),altTr:altTr.slice(0,300)}});}catch(error){await unlink(destination).catch(()=>{});throw error;}
}
export async function readMedia(storageKey:string){return readFile(safePath(storageKey));}
export async function deleteMediaFile(storageKey:string){await unlink(safePath(storageKey)).catch(()=>{});}
export const uploadLimits={maxImageBytes,maxPdfBytes};
