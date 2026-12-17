import { chunk } from "@/lib/rag";
import { NextResponse } from "next/server";
import { z } from "zod";
import { adminClient, requireAdmin } from "@/lib/supabase";
import { embed } from "@/lib/ai";
const Body = z.object({ title: z.string().min(3), source_url: z.string().url(), organization: z.string().optional(), category: z.string().optional(), content: z.string().min(50), status: z.enum(["pending", "verified"]), last_verified: z.string().optional() });
export async function POST(req: Request) {
  const user = await requireAdmin(); if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 }); // server-side check
  const p = Body.safeParse(await req.json().catch(() => ({}))); if (!p.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  const db = adminClient(); const { data: doc, error } = await db.from("knowledge_documents").insert({ ...p.data, last_verified: p.data.last_verified || null }).select("id").single();
  if (error || !doc) return NextResponse.json({ error: "Save failed" }, { status: 500 });
  try {
    const parts = chunk(p.data.content), vecs = await embed(parts);
    await db.from("knowledge_chunks").insert(parts.map((content, i) => ({ document_id: doc.id, content, embedding: vecs[i] })));
    await db.from("knowledge_documents").update({ processing: "done" }).eq("id", doc.id);
  } catch { await db.from("knowledge_documents").update({ processing: "failed", error: "Embedding failed" }).eq("id", doc.id); }
  await db.from("audit_log").insert({ actor: user.id, action: "kb_ingest", detail: { title: p.data.title } });
  return NextResponse.json({ ok: true, id: doc.id });
}
