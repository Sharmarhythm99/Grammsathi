"use client"; import { useState } from "react"; import { REGIONS } from "@/lib/regions"; import { Mic, Volume2, Copy, Trash2 } from "lucide-react";
type Msg = { role: "user" | "assistant"; text: string; sources?: { title: string; url: string; lastVerified?: string }[] };
const SUGG = ["Rajasthan mein ek student ke liye kaun-kaun si scholarship schemes available ho sakti hain?", "What documents are generally required for a scheme application?", "How can I start a small business in my village?"];
export default function Chat() {
  const [lang, setLang] = useState<"hi" | "en">("hi"), [msgs, setMsgs] = useState<Msg[]>([]), [q, setQ] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [cid, setCid] = useState<string>(), [district, setDistrict] = useState("");
  async function send(text = q, retry = false) {
    if (busy || !text || text.trim().length < 2) return; setErr(""); setBusy(true); setQ("");
    const past = retry ? msgs.slice(0, -1) : msgs;
    if (!retry) setMsgs((m) => [...m, { role: "user", text }]);
    try {
      const history = past.slice(-6).map((m) => ({ role: m.role, content: m.text.slice(0, 4000) }));
      const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: text, lang, conversationId: cid, district: district || undefined, history }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.error);
      setCid(j.conversationId ?? cid); setMsgs((m) => [...m, { role: "assistant", text: j.answer, sources: j.sources }]);
    } catch (e) { setErr((e as Error).message || "Something went wrong"); } finally { setBusy(false); }
  }
  const mic = () => { const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition; if (!SR) return setErr("Voice input not supported in this browser."); const r = new SR(); r.lang = lang === "hi" ? "hi-IN" : "en-IN"; r.onresult = (e: any) => setQ(e.results[0][0].transcript); r.start(); };
  const speak = (t: string) => { const u = new SpeechSynthesisUtterance(t); u.lang = lang === "hi" ? "hi-IN" : "en-IN"; speechSynthesis.speak(u); };
  return (<div className="space-y-4"><div className="flex items-center gap-3"><h1 className="text-2xl font-bold text-navy">AI Assistant</h1>
    <select className="input w-auto" value={lang} onChange={(e) => setLang(e.target.value as "hi" | "en")}><option value="hi">हिन्दी</option><option value="en">English</option></select><select className="input w-auto" value={district} onChange={(e) => setDistrict(e.target.value)} aria-label="District"><option value="">District (optional)</option>{REGIONS.Rajasthan.map((d) => <option key={d}>{d}</option>)}</select>
    <button onClick={() => { setMsgs([]); setCid(undefined); }} className="ml-auto flex items-center gap-1 text-sm"><Trash2 size={14} />Clear</button></div>
    {!msgs.length && <div className="flex flex-wrap gap-2">{SUGG.map((s) => <button key={s} className="rounded-full border px-3 py-1 text-sm" onClick={() => send(s)}>{s}</button>)}</div>}
    <div className="space-y-3">{msgs.map((m, i) => <div key={i} className={`card ${m.role === "user" ? "bg-soft" : ""}`}><p className="whitespace-pre-wrap">{m.text}</p>
      {m.sources && m.sources.length > 0 && <ul className="mt-3 space-y-1 border-t pt-2 text-sm">{m.sources.map((s, k) => <li key={k}>[{k + 1}] <a className="text-brand underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a> {s.lastVerified && `· verified ${s.lastVerified}`}</li>)}</ul>}
      {m.role === "assistant" && <div className="mt-2 flex gap-3 text-gray-500"><button onClick={() => navigator.clipboard.writeText(m.text)} aria-label="Copy"><Copy size={16} /></button><button onClick={() => speak(m.text)} aria-label="Listen"><Volume2 size={16} /></button></div>}</div>)}
      {busy && <div className="card animate-pulse text-gray-400">Thinking…</div>}</div>
    {err && <p className="text-red-600">{err} <button className="underline" onClick={() => send(msgs.at(-1)?.text, true)}>Retry</button></p>}
    <div className="flex gap-2"><input className="input" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder={lang === "hi" ? "अपना प्रश्न लिखें…" : "Type your question…"} />
      <button onClick={mic} className="rounded-lg border px-3" aria-label="Voice input"><Mic size={18} /></button><button className="btn" disabled={busy} onClick={() => send()}>Send</button></div></div>);
}
