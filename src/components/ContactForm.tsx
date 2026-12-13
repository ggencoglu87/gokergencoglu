"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Script from "next/script";
import { copy, type Locale } from "@/lib/copy";
export function ContactForm({ locale }: { locale: Locale }) {
  const c = copy[locale]; const [state, setState] = useState<"idle"|"sending"|"success"|"error">("idle");const [requestType,setRequestType]=useState("contact");
  const formRef=useRef<HTMLFormElement>(null);
  useEffect(()=>{const request=new URLSearchParams(window.location.search).get("type");if(request&&["hire","job_offer","project","quote","partnership","meeting"].includes(request)&&formRef.current){const select=formRef.current.elements.namedItem("type") as HTMLSelectElement|null;if(select){select.value=request;select.dispatchEvent(new Event("change",{bubbles:true}));}}},[]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setState("sending");
    const form = event.currentTarget; const data = new FormData(form);
    const payload = Object.fromEntries(data.entries());payload.timezone=requestType==="meeting"?Intl.DateTimeFormat().resolvedOptions().timeZone:"";
    try { const response = await fetch("/api/inquiries", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({...payload, locale}) }); if(!response.ok) throw new Error(); setState("success"); form.reset(); } catch { setState("error"); }
  }
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  return <form ref={formRef} className="contactForm" onSubmit={submit}>
    <div className="formGrid"><label>{c.formName}<input required minLength={2} maxLength={100} name="name" autoComplete="name"/></label><label>{c.formEmail}<input required type="email" maxLength={254} name="email" autoComplete="email"/></label></div>
    <div className="formGrid"><label>{c.formCompany}<input maxLength={120} name="company" autoComplete="organization"/></label><label>{c.formType}<select name="type" defaultValue="contact" onChange={e=>setRequestType(e.target.value)}>{c.types.map((type,i)=><option key={type} value={["contact","hire","job_offer","project","quote","partnership","meeting"][i]}>{type}</option>)}</select></label></div>
    {requestType==="meeting"&&<label>{c.meetingTime}<input type="datetime-local" name="preferredTime"/></label>}
    <label>{c.formMessage}<textarea required minLength={10} maxLength={5000} rows={5} name="message"/></label>
    <input name="website" className="honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true"/>
    {siteKey && <div className="turnstile" data-sitekey={siteKey} aria-label="Cloudflare Turnstile challenge"><Turnstile siteKey={siteKey}/></div>}
    <div className="formFoot"><button className="button primary" disabled={state==="sending"}>{state==="sending"?c.sending:c.submit}<span>↗</span></button><p>{c.privacy}</p></div>
    {state==="success"&&<p role="status" className="formSuccess">{c.success}</p>}{state==="error"&&<p role="alert" className="formError">{c.failure}</p>}
  </form>;
}
function Turnstile({ siteKey }: {siteKey:string}) {
  const [token,setToken]=useState("");
  return <><Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive"/><div className="cf-turnstile" data-sitekey={siteKey} data-callback="turnstileCallback"/><input type="hidden" name="turnstileToken" value={token}/><TurnstileCallback onToken={setToken}/></>;
}
function TurnstileCallback({onToken}:{onToken:(token:string)=>void}) {
  useEffect(()=>{(window as unknown as {turnstileCallback?:(t:string)=>void}).turnstileCallback=onToken;},[onToken]);
  return null;
}

