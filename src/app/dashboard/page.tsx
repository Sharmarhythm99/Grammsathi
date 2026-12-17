import Link from "next/link"; import { redirect } from "next/navigation"; import { serverClient } from "@/lib/supabase";
export const dynamic = "force-dynamic";
export default async function Dash() {
  const sb = serverClient(); const { data: { user } } = await sb.auth.getUser(); if (!user) redirect("/login");
  const [s, o, c, k] = await Promise.all([sb.from("saved_schemes").select("schemes(id,name)"), sb.from("saved_opportunities").select("opportunities(id,title)"), sb.from("conversations").select("id,created_at").order("created_at", { ascending: false }).limit(5), sb.from("document_checklists").select("checked,schemes(id,name)")]);
  return (<div className="space-y-4"><h1 className="text-2xl font-bold text-navy">Welcome, {user.email}</h1>
    <div className="grid gap-4 md:grid-cols-2">
      <div className="card"><h2 className="font-semibold">Saved schemes</h2>{(s.data as any[] ?? []).map((r) => <Link key={r.schemes.id} className="block text-brand underline" href={`/schemes/${r.schemes.id}`}>{r.schemes.name}</Link>)}{!s.data?.length && <p className="text-sm text-gray-500">Nothing saved yet.</p>}</div>
      <div className="card"><h2 className="font-semibold">Saved opportunities</h2>{(o.data as any[] ?? []).map((r) => <p key={r.opportunities.id}>{r.opportunities.title}</p>)}{!o.data?.length && <p className="text-sm text-gray-500">Nothing saved yet.</p>}</div>
      <div className="card"><h2 className="font-semibold">Checklist progress</h2>{(k.data as any[] ?? []).map((r) => <Link key={r.schemes.id} className="block underline" href={`/schemes/${r.schemes.id}`}>{r.schemes.name}: {r.checked.length} done</Link>)}</div>
      <div className="card"><h2 className="font-semibold">Recent AI conversations</h2>{c.data?.map((r) => <p key={r.id} className="text-sm">{new Date(r.created_at).toLocaleString()}</p>)}<Link href="/chat" className="btn mt-2">New chat</Link></div></div></div>);
}
