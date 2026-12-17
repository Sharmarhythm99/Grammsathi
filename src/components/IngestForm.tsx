"use client"; import { useState } from "react";
export default function IngestForm() {
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) { e.preventDefault(); setBusy(true); const f = Object.fromEntries(new FormData(e.currentTarget) as unknown as Iterable<[string, FormDataEntryValue]>); 
    const r = await fetch("/api/admin/ingest", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) }); const j = await r.json(); setBusy(false); setMsg(r.ok ? "Document processed & embedded." : j.error); }
  return (<form onSubmit={submit} className="card space-y-2"><h2 className="font-semibold">Add knowledge document</h2>
    <input name="title" required placeholder="Title" className="input" /><input name="source_url" required type="url" placeholder="Official source URL" className="input" />
    <input name="organization" placeholder="Organization" className="input" /><input name="category" placeholder="Category" className="input" />
    <input name="last_verified" type="date" className="input" /><select name="status" className="input"><option value="pending">Pending verification</option><option value="verified">Verified (I checked the source)</option></select>
    <input type="file" accept=".txt,.md" className="text-sm" onChange={async (e) => { const t = await e.target.files?.[0]?.text(); const a = document.querySelector<HTMLTextAreaElement>("textarea[name=content]"); if (t && a) a.value = t; }} /><textarea name="content" required minLength={50} rows={8} placeholder="Paste text from the official source" className="input" />
    <button className="btn" disabled={busy}>{busy ? "Processing…" : "Save & embed"}</button><p className="text-sm">{msg}</p></form>);
}
