import { db } from "@/lib/db";
import { copy,type Locale } from "@/lib/copy";
import sanitizeHtml from "sanitize-html";

export function cleanRichText(html:string){return sanitizeHtml(html,{allowedTags:["p","br","h2","h3","ul","ol","li","strong","em","blockquote","code","pre","a","img","hr"],allowedAttributes:{a:["href","rel","target"],img:["src","alt"]},allowedSchemes:["https","mailto"],exclusiveFilter:frame=>frame.tag==="img"&&!/^\/api\/media\/[A-Za-z0-9_-]{6,40}$/.test(frame.attribs.src||"")});}
export function hasMisleadingSoftwareIdentity(value:string){return /\bsoftware\s+engineering\b|\bsoftware\s+engineer(?:ing)?\s+student\b/i.test(value);}

const fields = ["headline","intro","sectionTitle","sectionText","workTitle","workText","ctaTitle","ctaText"] as const;
export async function homeContent(locale:Locale) {
  const defaults=copy[locale];
  const keys=fields.map(field=>`home.${field}.${locale}`);
  try {
    const rows=await db.siteContent.findMany({where:{key:{in:keys},published:true}});
    const values=new Map(rows.map(row=>[row.key,row.value]));
    return Object.fromEntries(fields.map(field=>{const value=values.get(`home.${field}.${locale}`);return [field,typeof value==="string"&&!hasMisleadingSoftwareIdentity(value)?value:defaults[field]];})) as Pick<typeof defaults,typeof fields[number]>;
  } catch { return Object.fromEntries(fields.map(field=>[field,defaults[field]])) as Pick<typeof defaults,typeof fields[number]>; }
}
