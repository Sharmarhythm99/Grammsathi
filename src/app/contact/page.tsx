"use client"; import { useState } from "react";
export default function Contact() {
  const [msg, setMsg] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget) as unknown as Iterable<[string, FormDataEntryValue]>);
    const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) }); setMsg(r.ok ? "Thanks, message received." : "Please check your details and retry."); }
  return <form onSubmit={submit} className="card mx-auto max-w-md space-y-3"><h1 className="text-xl font-bold">Contact</h1><input name="name" required className="input" placeholder="Name" /><input name="email" type="email" required className="input" placeholder="Email" /><textarea name="message" required minLength={10} rows={5} className="input" placeholder="Message" /><button className="btn">Send</button><p className="text-sm">{msg}</p></form>;
}
