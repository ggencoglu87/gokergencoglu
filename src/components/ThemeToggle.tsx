"use client";
import { Moon, Sun } from "lucide-react";
export function ThemeToggle() {
  function toggle() { const dark=document.documentElement.dataset.theme!=="light";const next=dark?"light":"dark";document.documentElement.dataset.theme=next;localStorage.setItem("theme",next); }
  return <button className="iconButton" type="button" aria-label="Toggle color theme" onClick={toggle}><Sun className="sunIcon" size={17}/><Moon className="moonIcon" size={17}/></button>;
}

