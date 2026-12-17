import AdminPanels from "@/components/AdminPanels"; import SchemeForm from "@/components/SchemeForm"; import { redirect } from "next/navigation"; import { adminClient, requireAdmin } from "@/lib/supabase"; import IngestForm from "@/components/IngestForm";
export const dynamic = "force-dynamic";
export default async function Admin() {
  if (!(await requireAdmin())) redirect("/login"); // server-side role check
  const db = adminClient();
  const c = async (t: string, f?: [string, string | boolean]) => { let q = db.from(t).select("*", { count: "exact", head: true }); if (f) q = q.eq(f[0], f[1]); return (await q).count ?? 0; };
  const stats: [string, number][] = [["Schemes", await c("schemes")], ["KB documents", await c("knowledge_documents")], ["Verified docs", await c("knowledge_documents", ["status", "verified"])], ["Conversations", await c("conversations")], ["AI requests", await c("ai_requests")], ["Failed AI requests", await c("ai_requests", ["ok", false])]];
  const users = (await db.auth.admin.listUsers({ perPage: 200 })).data.users ?? []; const roles = (await db.from("user_roles").select("user_id,role")).data ?? [];
  const { data: active } = await db.from("conversations").select("user_id"); const { data: lat } = await db.from("ai_requests").select("ms,retrieved").order("created_at", { ascending: false }).limit(100);
  stats.splice(0, 0, ["Registered users", users.length], ["Active users (used chat)", new Set((active ?? []).map((a: any) => a.user_id)).size], ["Avg AI response (ms)", lat?.length ? Math.round(lat.reduce((a: number, r: any) => a + (r.ms ?? 0), 0) / lat.length) : 0], ["Chats with no source found", (lat ?? []).filter((r: any) => !r.retrieved).length]);
  const panels = { schemes: (await db.from("schemes").select("*").order("created_at", { ascending: false }).limit(100)).data ?? [], opps: (await db.from("opportunities").select("*").order("created_at", { ascending: false }).limit(100)).data ?? [], docs: (await db.from("knowledge_documents").select("id,title,status,processing,error,last_verified,source_url").order("created_at", { ascending: false }).limit(100)).data ?? [], users: users.map((u) => ({ id: u.id, email: u.email ?? "", role: roles.find((r: any) => r.user_id === u.id)?.role ?? "user" })), settings: Object.fromEntries(((await db.from("ai_settings").select("key,value")).data ?? []).map((r: any) => [r.key, r.value])), me: (await requireAdmin())!.id };
  return (<div className="space-y-6"><h1 className="text-2xl font-bold text-navy">Admin</h1>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3">{stats.map(([k, v]) => <div key={k} className="card"><p className="text-sm text-gray-500">{k}</p><p className="text-2xl font-bold">{v}</p></div>)}</div>
    <p className="text-sm">AI provider configured: {process.env.AI_API_KEY ? "yes" : "no"}</p><SchemeForm /><IngestForm /><AdminPanels {...panels} /></div>);
}
