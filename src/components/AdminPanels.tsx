"use client"; import { useState } from "react"; import { useRouter } from "next/navigation";
type R = Record<string, any>;
export default function AdminPanels({ schemes, opps, docs, users, settings, me }: { schemes: R[]; opps: R[]; docs: R[]; users: R[]; settings: R; me: string }) {
  const router = useRouter(); const [msg, setMsg] = useState("");
  async function act(action: string, id?: string, data?: R, confirmMsg?: string) {
    if (confirmMsg && !confirm(confirmMsg)) return; setMsg("Working…");
    const r = await fetch("/api/admin/action", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, id, data }) }); const j = await r.json(); setMsg(r.ok ? "Done" : j.error); if (r.ok) router.refresh();
  }
  const fd = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); return Object.fromEntries(new FormData(e.currentTarget) as unknown as Iterable<[string, string]>) as R; };
  const St = ({ v }: { v: string }) => <select name="status" defaultValue={v} className="input w-auto"><option value="demo">demo</option><option value="pending">pending</option><option value="verified">verified</option></select>;
  return (<div className="space-y-6"><p className="sticky top-0 bg-white py-1 text-sm font-medium text-brand">{msg}</p>
    <section className="card space-y-2"><h2 className="font-semibold">Schemes ({schemes.length})</h2>{schemes.map((s) => <details key={s.id} className="border-t pt-2"><summary className="cursor-pointer">{s.name} · <span className="text-xs">{s.status}</span></summary>
      <form className="mt-2 space-y-2" onSubmit={(e) => act("scheme_update", s.id, fd(e))}>{["name", "category", "official_url", "source_url"].map((k) => <input key={k} name={k} defaultValue={s[k] ?? ""} placeholder={k} className="input" />)}
        {["benefits", "eligibility", "application_process"].map((k) => <textarea key={k} name={k} defaultValue={s[k] ?? ""} placeholder={k} className="input" />)}
        <div className="flex flex-wrap gap-2"><St v={s.status} /><input name="last_verified" type="date" defaultValue={s.last_verified ?? ""} className="input w-auto" /><button className="btn">Update</button>
          <button type="button" className="rounded-lg border border-red-300 px-3 text-red-600" onClick={() => act("scheme_delete", s.id, undefined, "Delete this scheme?")}>Delete</button></div></form></details>)}</section>
    <section className="card space-y-2"><h2 className="font-semibold">Opportunities ({opps.length})</h2>
      <form className="grid gap-2 md:grid-cols-2" onSubmit={(e) => { act("opp_add", undefined, fd(e)); e.currentTarget.reset(); }}><input name="title" required placeholder="Title" className="input" /><select name="type" className="input">{["Government Job", "Skill Development", "Scholarship", "Entrepreneurship", "Training"].map((t) => <option key={t}>{t}</option>)}</select>
        <textarea name="description" placeholder="Description" className="input" /><textarea name="eligibility" placeholder="Eligibility" className="input" /><input name="official_url" placeholder="Official link" className="input" /><input name="deadline" type="date" className="input" /><St v="demo" /><input name="last_verified" type="date" className="input" /><button className="btn">Add opportunity</button></form>
      {opps.map((o) => <div key={o.id} className="flex items-center justify-between border-t pt-2 text-sm"><span>{o.title} · {o.status}{o.deadline ? ` · ${o.deadline}` : ""}</span><span className="flex gap-2">
        {o.status !== "verified" && <button className="underline" onClick={() => act("opp_update", o.id, { status: "verified", last_verified: new Date().toISOString().slice(0, 10) }, "Mark verified? Only if you checked the official source.")}>Verify</button>}
        <button className="text-red-600 underline" onClick={() => act("opp_delete", o.id, undefined, "Remove this opportunity?")}>Remove</button></span></div>)}</section>
    <section className="card space-y-2"><h2 className="font-semibold">Knowledge base ({docs.length})</h2>{docs.map((d) => <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 border-t pt-2 text-sm"><span><a className="underline" href={d.source_url} target="_blank" rel="noopener noreferrer">{d.title}</a> · {d.status} · {d.processing}{d.error ? ` (${d.error})` : ""}</span><span className="flex gap-2">
      <button className="underline" onClick={() => act("kb_reprocess", d.id)}>Reprocess</button>
      <button className="underline" onClick={() => act("kb_status", d.id, { status: d.status === "verified" ? "outdated" : "verified", last_verified: new Date().toISOString().slice(0, 10) }, d.status === "verified" ? "Mark outdated?" : "Mark verified? Only if you checked the source.")}>{d.status === "verified" ? "Mark outdated" : "Verify"}</button>
      <button className="text-red-600 underline" onClick={() => act("kb_delete", d.id, undefined, "Delete document and its embeddings?")}>Delete</button></span></div>)}</section>
    <section className="card space-y-2"><h2 className="font-semibold">AI configuration</h2><form className="space-y-2" onSubmit={(e) => act("settings_save", undefined, fd(e))}>
      <label className="block text-sm">Retrieved chunks (1–10)<input name="top_k" type="number" min={1} max={10} defaultValue={settings.top_k ?? 5} className="input" /></label>
      <label className="block text-sm">Minimum similarity (0–1)<input name="min_similarity" type="number" step="0.05" min={0} max={1} defaultValue={settings.min_similarity ?? 0.25} className="input" /></label>
      <label className="block text-sm">Extra guidance (cannot override safety rules)<textarea name="extra_prompt" maxLength={500} defaultValue={settings.extra_prompt ?? ""} className="input" /></label><button className="btn">Save</button></form></section>
    <section className="card space-y-2"><h2 className="font-semibold">Users ({users.length})</h2>{users.map((u) => <div key={u.id} className="flex items-center justify-between border-t pt-2 text-sm"><span>{u.email} · {u.role}</span>{u.id !== me && <button className="underline" onClick={() => act("role_set", undefined, { user_id: u.id, role: u.role === "admin" ? "user" : "admin" }, `Change role of ${u.email}?`)}>{u.role === "admin" ? "Remove admin" : "Make admin"}</button>}</div>)}</section></div>);
}
