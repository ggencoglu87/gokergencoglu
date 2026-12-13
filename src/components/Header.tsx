"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { copy, type Locale } from "@/lib/copy";
export function Header({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const c = copy[locale];
  const links = ["about", "projects", "infrastructure", "labs", "certifications", "skills", "resume", "services", "journal"] as const;
  return <header className="header"><Link href={`/${locale}`} className="wordmark" aria-label="Goker Gencoglu home"><span className="mark">gg</span><span>GOKER GENCOGLU</span></Link>
    <nav className={open ? "nav open" : "nav"} aria-label="Main navigation">{links.map((key, i) => <Link onClick={() => setOpen(false)} key={key} href={`/${locale}/${key}`}>{c.nav[i]}</Link>)}</nav>
    <div className="headerActions"><Link href={`/${locale}/contact`} className="navCta">{c.contact}<ArrowUpRight size={14}/></Link><Link className="locale" href={`/${locale === "en" ? "tr" : "en"}`} aria-label={locale === "en" ? "Türkçe" : "English"}>{locale === "en" ? "TR" : "EN"}</Link><ThemeToggle/><button className="mobileMenu" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"}>{open ? <X/> : <Menu/>}</button></div>
  </header>;
}
