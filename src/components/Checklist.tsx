"use client"; import { useState } from "react"; import { browserClient } from "@/lib/supabase-browser";
export default function Checklist({ schemeId, docs, initial }: { schemeId: string; docs: { id: string; name: string }[]; initial: string[] }) {
  const [on, setOn] = useState<string[]>(initial), [msg, setMsg] = useState("");
  async function toggle(id: string) {
    const next = on.includes(id) ? on.filter((x) => x !== id) : [...on, id]; setOn(next);
    const sb = browserClient(); const { data: { user } } = await sb.auth.getUser();
    if (!user) return setMsg("Log in to save your progress.");
    const { error } = await sb.from("document_checklists").upsert({ user_id: user.id, scheme_id: schemeId, checked: next, updated_at: new Date().toISOString() }); setMsg(error ? "Could not save" : "Saved");
  }
  return (<div className="card"><h3 className="font-semibold">Document checklist ({on.length}/{docs.length})</h3>
    <div className="my-2 h-2 rounded bg-gray-100"><div className="h-2 rounded bg-brand" style={{ width: `${docs.length ? (on.length / docs.length) * 100 : 0}%` }} /></div>
    {docs.map((d) => <label key={d.id} className="flex gap-2 py-1"><input type="checkbox" checked={on.includes(d.id)} onChange={() => toggle(d.id)} />{d.name}</label>)}
    <p className="text-xs text-gray-500">{msg}</p><button className="mt-2 text-sm underline print:hidden" onClick={() => window.print()}>Print</button></div>);
}
