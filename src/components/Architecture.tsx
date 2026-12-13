"use client";
import {useState} from "react";
import {CircleCheck,Network,ShieldCheck,Workflow} from "lucide-react";
import type {Locale} from "@/lib/copy";
const details={en:["Screens public requests before they reach application services.","Runs the application logic behind a narrow, deliberate boundary.","Persists only the information the service needs, with backup planning.","Collects service health signals without exposing private system details."],tr:["Kamuya açık istekleri uygulama hizmetlerine ulaşmadan önce denetler.","Uygulama mantığını belirgin ve kontrollü bir sınırın arkasında çalıştırır.","Hizmetin gereksinim duyduğu veriyi yedekleme planıyla saklar.","Özel sistem bilgilerini açığa çıkarmadan hizmet sağlığını izler."]} as const;
const captions={en:["INGRESS · POLICY","RUNTIME · SERVICES","STATE · BACKUPS","HEALTH · SIGNALS"],tr:["GİRİŞ · POLİTİKA","ÇALIŞMA · HİZMETLER","VERİ · YEDEKLEME","SAĞLIK · SİNYAL"]} as const;
const icons=[ShieldCheck,Workflow,Network,CircleCheck];
export function Architecture({labels,locale}:{labels:readonly string[];locale:Locale}){
  const [active,setActive]=useState(0);const detail=details[locale];const caption=captions[locale];
  return <div className="diagramWrap"><p className="diagramHint">{locale==="en"?"Select a layer to inspect its role":"Katmanların görevini görmek için seçin"}</p><div className="diagram" role="group" aria-label={locale==="en"?"Interactive reference architecture":"Etkileşimli örnek mimari"}>
    <div className="diagramColumn"><span className="diagramIndex">01</span><Layer index={0} active={active} select={setActive} labels={labels} caption={caption}/><div className="connector"/><Layer index={1} active={active} select={setActive} labels={labels} caption={caption}/></div>
    <div className="diagramColumn offset"><span className="diagramIndex">02</span><Layer index={2} active={active} select={setActive} labels={labels} caption={caption}/><div className="connector"/><Layer index={3} active={active} select={setActive} labels={labels} caption={caption}/></div>
    <svg className="diagramLinks" viewBox="0 0 620 200" preserveAspectRatio="none" aria-hidden="true"><path d="M170 47 C280 47 310 147 430 147"/><path d="M170 147 C280 147 310 47 430 47"/></svg></div>
    <p className="diagramDetail" aria-live="polite"><span>{labels[active]}</span>{detail[active]}</p>
  </div>;
}
function Layer({index,active,select,labels,caption}:{index:number;active:number;select:(index:number)=>void;labels:readonly string[];caption:readonly string[]}){const Icon=icons[index];return <button type="button" className={`diagramNode ${active===index?"selected":""}`} aria-pressed={active===index} onClick={()=>select(index)}><span className="diagramIcon"><Icon size={19}/></span><span>{labels[index]}</span><small>{caption[index]}</small></button>}

