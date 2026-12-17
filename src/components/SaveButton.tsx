"use client"; import { useState } from "react"; import { browserClient } from "@/lib/supabase-browser";
export default function SaveButton({ table, col, id }: { table: "saved_schemes" | "saved_opportunities"; col: "scheme_id" | "opportunity_id"; id: string }) {
  const [msg, setMsg] = useState("Save");
  async function save() { const sb = browserClient(); const { data: { user } } = await sb.auth.getUser(); if (!user) return setMsg("Log in to save");
    const { error } = await sb.from(table).upsert({ user_id: user.id, [col]: id }); setMsg(error ? "Failed" : "Saved ✓"); }
  return <button onClick={save} className="rounded border px-2 py-1 text-xs">{msg}</button>;
}
