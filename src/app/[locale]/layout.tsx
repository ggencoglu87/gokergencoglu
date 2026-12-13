import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/Header";
import { copy, type Locale } from "@/lib/copy";
import "../globals.css";
export async function generateMetadata({params}:{params:Promise<{locale:Locale}>}):Promise<Metadata>{const {locale}=await params;const title=locale==="en"?"Goker Gencoglu — IT, Cybersecurity & Infrastructure":"Goker Gencoglu — Bilgi Teknolojileri, Siber Güvenlik ve Altyapı";const description=locale==="en"?"Information Technology, cybersecurity, network infrastructure, Linux and Windows systems, and cloud infrastructure portfolio of Goker Gencoglu.":"Goker Gencoglu'nun bilgi teknolojileri, siber güvenlik, ağ altyapısı, Linux ve Windows sistemleri ve bulut altyapısı portfolyosu.";return{title:{default:title,template:`%s — Goker Gencoglu`},description,alternates:{canonical:`/${locale}`,languages:{en:"/en",tr:"/tr","x-default":"/en"}},openGraph:{type:"website",siteName:"Goker Gencoglu",title,description,locale:locale==="en"?"en_US":"tr_TR"},twitter:{card:"summary_large_image",title,description},robots:{index:true,follow:true}}}
export function generateStaticParams(){ return [{locale:"en"},{locale:"tr"}]; }
export default async function LocaleLayout({children,params}:{children:React.ReactNode;params:Promise<{locale:string}>}) {
  const {locale}=await params; if(!(locale in copy)) notFound(); const valid=locale as Locale;
  return <><LocaleLanguage locale={valid}/><a className="skipLink" href="#main">{valid==="en"?"Skip to content":"İçeriğe geç"}</a><Header locale={valid}/>{children}<footer className="footer"><div><LinkMark/><span>© {new Date().getFullYear()} Goker Gencoglu</span></div><p>{valid==="en"?"Built with intention. Designed for the long run.":"Özenle tasarlandı. Uzun ömürlü olması için geliştirildi."}</p><a href="/sitemap.xml">Sitemap</a></footer></>;
}
function LinkMark(){return <Link className="wordmark footerBrand" href="/en"><span className="mark">gg</span><span>GOKER GENCOGLU</span></Link>}
function LocaleLanguage({locale}:{locale:Locale}){return <script dangerouslySetInnerHTML={{__html:`document.documentElement.lang=${JSON.stringify(locale)};`}}/>}

