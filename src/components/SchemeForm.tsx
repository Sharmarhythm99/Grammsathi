"use client"; import { useState } from "react";
export default function SchemeForm() {
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget) as unknown as Iterable<[string, FormDataEntryValue]>);
    const r = await fetch("/api/admin/scheme", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) }); const j = await r.json(); setMsg(r.ok ? "Scheme saved." : j.error); }
  return (<form onSubmit={submit} className="card space-y-2"><h2 className="font-semibold">Add scheme</h2>
    <input name="name" required placeholder="Scheme name" className="input" /><input name="category" required placeholder="Category (e.g. Education)" className="input" />
    <textarea name="benefits" placeholder="Benefits" className="input" /><textarea name="eligibility" placeholder="Eligibility" className="input" /><textarea name="application_process" placeholder="Application process" className="input" />
    <input name="official_url" placeholder="Official application URL" className="input" /><input name="source_url" placeholder="Source URL" className="input" />
    <input name="audience" placeholder="Audience, comma separated (Student, Farmer…)" className="input" /><input name="districts" placeholder="Districts, comma separated (empty = all Rajasthan)" className="input" />
    <textarea name="documents" placeholder="Required documents, one per line" className="input" /><input name="last_verified" type="date" className="input" />
    <select name="status" className="input"><option value="demo">Demo</option><option value="pending">Pending</option><option value="verified">Verified</option></select>
    <button className="btn">Save scheme</button><p className="text-sm">{msg}</p></form>);
}
