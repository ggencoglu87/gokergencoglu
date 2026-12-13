"use client";
import { useState,type FormEvent } from "react";
import { LockKeyhole } from "lucide-react";
import { useRouter } from "next/navigation";
import { copy,type Locale } from "@/lib/copy";
export function AdminLogin({locale,title}:{locale:Locale;title:string}){
  const c=copy[locale];const [error,setError]=useState("");const [busy,setBusy]=useState(false);const router=useRouter();
  async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError("");const data=Object.fromEntries(new FormData(e.currentTarget).entries());try{const r=await fetch("/api/admin/session",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});if(!r.ok)throw new Error();router.replace(`/${locale}/admin`);router.refresh();}catch{setError(c.forbidden);}finally{setBusy(false);}}
  return <section className="loginPanel"><div className="loginIcon"><LockKeyhole/></div><p className="eyebrow">{c.admin}</p><h1>{title}</h1><p>{c.review}</p><form onSubmit={submit} className="contactForm"><label>{c.email}<input type="email" name="email" required autoComplete="username"/></label><label>{c.password}<input type="password" name="password" required autoComplete="current-password"/></label><label>Authenticator code (if enabled)<input type="text" name="totpCode" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code"/></label><button className="button primary" disabled={busy}>{busy?c.sending:c.signIn}</button>{error&&<p role="alert" className="formError">{error}</p>}</form></section>;
}
