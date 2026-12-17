"use client"; import { useState } from "react"; import { browserClient } from "@/lib/supabase-browser";
export default function Login() {
  const [email, setE] = useState(""), [pw, setP] = useState(""), [msg, setM] = useState(""); const sb = browserClient();
  const go = async (up: boolean) => { const { error } = up ? await sb.auth.signUp({ email, password: pw }) : await sb.auth.signInWithPassword({ email, password: pw }); setM(error ? error.message : up ? "Check your email to confirm." : "Logged in."); };
  return (<div className="card mx-auto max-w-sm space-y-3"><h1 className="text-xl font-bold">Login / Sign up</h1>
    <input className="input" placeholder="Email" value={email} onChange={(e) => setE(e.target.value)} /><input className="input" type="password" placeholder="Password" value={pw} onChange={(e) => setP(e.target.value)} />
    <div className="flex gap-2"><button className="btn" onClick={() => go(false)}>Login</button><button className="rounded-lg border px-4 py-2" onClick={() => go(true)}>Sign up</button>
    <button className="ml-auto text-sm underline" onClick={async () => { const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/reset-password` }); setM(error ? error.message : "Reset email sent."); }}>Forgot?</button></div>
    {msg && <p className="text-sm">{msg}</p>}</div>);
}
