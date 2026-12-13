import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {cleanRichText} from "@/lib/content";
import {db} from "@/lib/db";
import {currentAdmin} from "@/lib/auth";
import {type Locale} from "@/lib/copy";
export const dynamic="force-dynamic";
export async function generateMetadata({params}:{params:Promise<{locale:Locale;slug:string}>}):Promise<Metadata>{const {locale,slug}=await params;const a=await db.article.findFirst({where:{slug,status:"published"}});if(!a)return{};return{title:locale==="en"?(a.seoTitleEn||a.titleEn):(a.seoTitleTr||a.titleTr),description:locale==="en"?(a.seoDescriptionEn||a.excerptEn):(a.seoDescriptionTr||a.excerptTr)}}
export default async function ArticlePage({params,searchParams}:{params:Promise<{locale:Locale;slug:string}>;searchParams:Promise<{preview?:string}>}){const {locale,slug}=await params;const preview=(await searchParams).preview==="1"&&await currentAdmin();const article=await db.article.findFirst({where:{slug,...(preview?{}:{status:"published"})}});if(!article)notFound();const html=locale==="en"?article.bodyEn:article.bodyTr;const body=cleanRichText(html);return <main id="main" className="subPage shell"><article className="caseStudy">{preview&&<p className="previewBanner">Draft preview · visible only to an administrator</p>}<p className="eyebrow">{article.publishedAt?.toLocaleDateString(locale==="en"?"en-US":"tr-TR")}</p><h1>{locale==="en"?article.titleEn:article.titleTr}</h1><p className="caseSummary">{locale==="en"?article.excerptEn:article.excerptTr}</p><div className="richPublicContent" dangerouslySetInnerHTML={{__html:body}}/></article></main>}
