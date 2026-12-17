"use client"; import { useState } from "react"; import { browserClient } from "@/lib/supabase-browser";
export default function Reset() {
  const [pw, setPw] = useState(""), [msg, setMsg] = useState("");
  async function save() { if (pw.length < 8) return setMsg("Use at least 8 characters."); const { error } = await browserClient().auth.updateUser({ password: pw }); setMsg(error ? error.message : "Password updated."); }
  return (<div className="card mx-auto max-w-sm space-y-3"><h1 className="text-xl font-bold">Set new password</h1><input type="password" className="input" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="New password" /><button className="btn" onClick={save}>Update</button><p className="text-sm">{msg}</p></div>);
}
