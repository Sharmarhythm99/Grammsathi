"use client"; import { useState } from "react"; import Link from "next/link"; import { Menu, X } from "lucide-react";
const L = [["/chat","AI Assistant"],["/schemes","Schemes"],["/eligibility","Eligibility"],["/agriculture","Agriculture"],["/opportunities","Opportunities"],["/how-it-works","How It Works"],["/dashboard","Dashboard"],["/profile","Profile"],["/admin","Admin"],["/login","Login"]];
export default function Nav() {
  const [open, setOpen] = useState(false);
  return (<nav className="sticky top-0 z-10 border-b bg-white px-6 py-3">
    <div className="flex items-center justify-between"><Link href="/" className="text-lg font-bold text-brand">GramSathi AI</Link>
      <button className="p-2 lg:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      <div className="hidden gap-4 text-sm lg:flex">{L.map(([h, t]) => <Link key={h} href={h} className="hover:text-brand">{t}</Link>)}</div></div>
    {open && <div className="flex flex-col lg:hidden">{L.map(([h, t]) => <Link key={h} href={h} className="py-2" onClick={() => setOpen(false)}>{t}</Link>)}</div>}
  </nav>);
}
