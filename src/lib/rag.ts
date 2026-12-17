import type { SupabaseClient } from "@supabase/supabase-js"; import { embed } from "@/lib/ai";
export function chunk(t: string, size = 900) { const out: string[] = []; let cur = ""; for (const p of t.split(/\n\s*\n/)) { if ((cur + p).length > size && cur) { out.push(cur.trim()); cur = ""; } cur += p + "\n\n"; } if (cur.trim()) out.push(cur.trim()); return out; }
export async function processDoc(db: SupabaseClient, id: string, content: string) {
  try { await db.from("knowledge_chunks").delete().eq("document_id", id); const parts = chunk(content), vecs = await embed(parts);
    await db.from("knowledge_chunks").insert(parts.map((c, i) => ({ document_id: id, content: c, embedding: vecs[i] })));
    await db.from("knowledge_documents").update({ processing: "done", error: null }).eq("id", id); return true;
  } catch { await db.from("knowledge_documents").update({ processing: "failed", error: "Embedding failed" }).eq("id", id); return false; }
}
