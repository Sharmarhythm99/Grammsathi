import { NextResponse } from "next/server"; import { z } from "zod"; import { adminClient, requireAdmin } from "@/lib/supabase"; import { processDoc } from "@/lib/rag";
const A = z.object({ action: z.enum(["scheme_update", "scheme_delete", "opp_add", "opp_update", "opp_delete", "kb_status", "kb_delete", "kb_reprocess", "settings_save", "role_set"]), id: z.string().uuid().optional(), data: z.record(z.string()).optional() });
const pick = (d: Record<string, string> = {}, keys: string[]) => Object.fromEntries(keys.filter((k) => k in d).map((k) => [k, d[k] === "" ? null : d[k]]));
const SCHEME = ["name", "category", "benefits", "eligibility", "application_process", "official_url", "source_url", "status", "last_verified"], OPP = ["title", "type", "description", "eligibility", "deadline", "official_url", "status", "last_verified"];
export async function POST(req: Request) {
  const u = await requireAdmin(); if (!u) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const p = A.safeParse(await req.json().catch(() => ({}))); if (!p.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  const { action, id, data } = p.data; const db = adminClient(); let err: any = null;
  const need = () => { if (!id) throw new Error("id"); return id; };
  try {
    if (action === "scheme_update") err = (await db.from("schemes").update({ ...pick(data, SCHEME), updated_at: new Date().toISOString() }).eq("id", need())).error;
    else if (action === "scheme_delete") err = (await db.from("schemes").delete().eq("id", need())).error;
    else if (action === "opp_add") err = (await db.from("opportunities").insert(pick(data, OPP))).error;
    else if (action === "opp_update") err = (await db.from("opportunities").update(pick(data, OPP)).eq("id", need())).error;
    else if (action === "opp_delete") err = (await db.from("opportunities").delete().eq("id", need())).error;
    else if (action === "kb_status") err = (await db.from("knowledge_documents").update(pick(data, ["status", "last_verified"])).eq("id", need())).error;
    else if (action === "kb_delete") err = (await db.from("knowledge_documents").delete().eq("id", need())).error;
    else if (action === "kb_reprocess") { const { data: d } = await db.from("knowledge_documents").select("content").eq("id", need()).single(); if (!d || !(await processDoc(db, id!, d.content))) err = "failed"; }
    else if (action === "settings_save") {
      const top = Number(data?.top_k), sim = Number(data?.min_similarity); if (!(top >= 1 && top <= 10) || !(sim >= 0 && sim <= 1)) return NextResponse.json({ error: "top_k 1-10, min_similarity 0-1" }, { status: 400 });
      err = (await db.from("ai_settings").upsert([{ key: "top_k", value: String(top) }, { key: "min_similarity", value: String(sim) }, { key: "extra_prompt", value: (data?.extra_prompt ?? "").slice(0, 500) }])).error;
    } else if (action === "role_set") { if (data?.user_id === u.id) return NextResponse.json({ error: "Cannot change your own role" }, { status: 400 }); if (!["user", "admin"].includes(data?.role ?? "")) return NextResponse.json({ error: "Invalid role" }, { status: 400 }); err = (await db.from("user_roles").upsert({ user_id: data!.user_id, role: data!.role })).error; }
  } catch { return NextResponse.json({ error: "Bad request" }, { status: 400 }); }
  if (err) return NextResponse.json({ error: "Action failed" }, { status: 500 });
  await db.from("audit_log").insert({ actor: u.id, action, detail: { id, keys: Object.keys(data ?? {}) } }); return NextResponse.json({ ok: true });
}
