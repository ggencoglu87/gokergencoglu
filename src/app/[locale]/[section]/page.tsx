import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, BadgeCheck, BookOpen, Braces, Cloud, FileText, FolderGit2, Shield, Workflow } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { copy,type Locale } from "@/lib/copy";
const pages = ["about","projects","infrastructure","labs","certifications","skills","resume","services","contact"] as const;
const icons = [BookOpen,FolderGit2,Cloud,Shield,BadgeCheck,Braces,FileText,Workflow];
type Page = typeof pages[number];
export async function generateStaticParams(){return ["en","tr"].flatMap(locale=>pages.map(section=>({locale,section})));}
export async function generateMetadata({params}:{params:Promise<{locale:Locale;section:Page}>}):Promise<Metadata>{const {locale,section}=await params;return {title:copy[locale][section]||"Portfolio",alternates:{canonical:`/${locale}/${section}`,languages:{en:`/en/${section}`,tr:`/tr/${section}`}}};}
export default async function SectionPage({params}:{params:Promise<{locale:Locale;section:Page}>}) {
  const {locale,section}=await params; if(!pages.includes(section)) notFound(); const c=copy[locale];
  if(section==="contact") return <main id="main" className="subPage shell"><Link className="backLink" href={`/${locale}`}><ArrowLeft size={15}/>{c.back}</Link><div className="pageHero"><p className="eyebrow">{c.contact}</p><h1>{c.contactPageTitle}</h1><p>{c.contactPageText}</p></div><div className="contactStandalone"><ContactForm locale={locale}/></div></main>;
  const title=c[section]; const Icon=icons[pages.indexOf(section)];
  return <main id="main" className="subPage shell"><Link className="backLink" href={`/${locale}`}><ArrowLeft size={15}/>{c.back}</Link><div className="pageHero"><p className="eyebrow">{c.eyebrow}</p><span className="pageIcon"><Icon size={24}/></span><h1>{title}</h1><p>{section==="about"?c.intro:c.workText}</p></div>
    <div className="contentStatement"><div><span className="number">{section==="projects"?"01":"—"}</span><h2>{section==="projects"?c.caseStudies:title}</h2></div><div><p>{c.comingSoon}</p><p className="verified"><BadgeCheck size={16}/>{c.verifiedNote}</p>{section==="infrastructure"&&<div className="referenceLabel"><Shield size={17}/>{c.featured} · {c.architectureNote}</div>}</div></div>
    <div className="pageCta"><p>{c.ctaTitle}</p><Link className="button primary" href={`/${locale}/contact`}>{c.primary}<ArrowUpRight size={16}/></Link></div>
  </main>;
}

