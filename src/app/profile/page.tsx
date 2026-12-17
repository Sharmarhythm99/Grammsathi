"use client"; import { useEffect, useState } from "react"; import { browserClient } from "@/lib/supabase-browser"; import { REGIONS, DEFAULT_STATE } from "@/lib/regions";
export default function Profile() {
  const sb = browserClient(); const [p, setP] = useState({ full_name: "", state: DEFAULT_STATE, district: "", language: "hi" }), [msg, setMsg] = useState("");
  useEffect(() => { sb.auth.getUser().then(async ({ data: { user } }) => { if (!user) return; const { data } = await sb.from("profiles").select("*").eq("id", user.id).maybeSingle(); if (data) setP({ full_name: data.full_name ?? "", state: data.state ?? DEFAULT_STATE, district: data.district ?? "", language: data.language ?? "hi" }); }); }, []);
  async function save(e: React.FormEvent) { e.preventDefault(); const { data: { user } } = await sb.auth.getUser(); if (!user) return; const { error } = await sb.from("profiles").upsert({ id: user.id, ...p }); setMsg(error ? "Could not save" : "Saved"); }
  return (<form onSubmit={save} className="card mx-auto max-w-md space-y-3"><h1 className="text-xl font-bold">Profile & location</h1>
    <input className="input" placeholder="Name" value={p.full_name} onChange={(e) => setP({ ...p, full_name: e.target.value })} />
    <select className="input" value={p.state} onChange={(e) => setP({ ...p, state: e.target.value, district: "" })}>{Object.keys(REGIONS).map((s) => <option key={s}>{s}</option>)}</select>
    <select className="input" value={p.district} onChange={(e) => setP({ ...p, district: e.target.value })}><option value="">District (optional)</option>{(REGIONS[p.state] ?? []).map((d) => <option key={d}>{d}</option>)}</select>
    <select className="input" value={p.language} onChange={(e) => setP({ ...p, language: e.target.value })}><option value="hi">हिन्दी</option><option value="en">English</option></select>
    <button className="btn">Save</button><p className="text-sm">{msg}</p></form>);
}
