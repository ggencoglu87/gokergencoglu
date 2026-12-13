import { db } from "@/lib/db";
import { copy,type Locale } from "@/lib/copy";

const fields = ["headline","intro","sectionTitle","sectionText","workTitle","workText","ctaTitle","ctaText"] as const;
export async function homeContent(locale:Locale) {
  const defaults=copy[locale];
  const keys=fields.map(field=>`home.${field}.${locale}`);
  try {
    const rows=await db.siteContent.findMany({where:{key:{in:keys}}});
    const values=new Map(rows.map(row=>[row.key,row.value]));
    return Object.fromEntries(fields.map(field=>{const value=values.get(`home.${field}.${locale}`);return [field,typeof value==="string"?value:defaults[field]];})) as Pick<typeof defaults,typeof fields[number]>;
  } catch { return Object.fromEntries(fields.map(field=>[field,defaults[field]])) as Pick<typeof defaults,typeof fields[number]>; }
}

