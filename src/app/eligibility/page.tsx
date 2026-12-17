"use client"; import { useState } from "react"; import Link from "next/link"; import { browserClient } from "@/lib/supabase-browser";
type S = { id: string; name: string; category: string; eligibility: string | null; status: string };
export default function Elig() {
  const [aud, setAud] = useState("Student"), [res, setRes] = useState<S[] | null>(null), [err, setErr] = useState("");
  async function go(e: React.FormEvent) { e.preventDefault(); setErr("");
    const { data, error } = await browserClient().from("schemes").select("id,name,category,eligibility,status").eq("state", "Rajasthan").contains("audience", [aud]);
    if (error) setErr("Could not load schemes. Try again."); else setRes(data as S[]); }
  return (<div className="space-y-4"><h1 className="text-2xl font-bold text-navy">Eligibility Assistant</h1>
    <form onSubmit={go} className="card flex flex-wrap items-end gap-3"><label className="text-sm">I am a<select className="input mt-1" value={aud} onChange={(e) => setAud(e.target.value)}>{["Student", "Farmer", "Job Seeker", "Entrepreneur", "Other"].map((a) => <option key={a}>{a}</option>)}</select></label><button className="btn">Find potentially relevant schemes</button></form>
    <p className="text-sm text-gray-500">We ask only what is needed. This is general guidance, not a decision: final eligibility is determined by the relevant authority.</p>
    {err && <p className="text-red-600">{err}</p>}
    {res && !res.length && <div className="card">No matching schemes yet. Try the AI Assistant or browse all schemes.</div>}
    {res?.map((s) => <div key={s.id} className="card"><Link href={`/schemes/${s.id}`} className="font-semibold text-brand underline">{s.name}</Link><p className="mt-1 text-sm">{s.eligibility ?? "Eligibility details not available."}</p><p className="mt-1 text-xs text-gray-500">Other details such as income, district or age may be needed; check the scheme page. Status: {s.status}</p></div>)}</div>);
}
