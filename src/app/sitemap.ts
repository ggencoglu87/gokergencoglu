import type {MetadataRoute} from "next";
export default function sitemap():MetadataRoute.Sitemap{const base=process.env.NEXT_PUBLIC_SITE_URL||"https://gokergencoglu.com";const sections=["","about","projects","infrastructure","labs","certifications","skills","resume","services","contact"];return ["en","tr"].flatMap(locale=>sections.map(section=>({url:`${base}/${locale}${section?`/${section}`:""}`,lastModified:new Date(),changeFrequency:"monthly" as const,priority:section===""?1:0.7})));}

