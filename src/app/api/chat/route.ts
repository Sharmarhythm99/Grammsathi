import { NextResponse } from "next/server";
import { z } from "zod";
import { adminClient, serverClient } from "@/lib/supabase";
import { chat, embed, systemPrompt } from "@/lib/ai";
const Body = z.object({ message: z.string().min(2).max(1000), lang: z.enum(["hi", "en"]), conversationId: z.string().uuid().optional(), district: z.string().max(40).optional(), history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(4000) })).max(6).default([]) });
const hits = new Map<string, number[]>(); // simple in-memory rate limit (use Upstash/Redis in production)
export async function POST(req: Request) {
  const t0 = Date.now(), ip = req.headers.get("x-forwarded-for") ?? "local";
  const recent = (hits.get(ip) ?? []).filter((t) => t0 - t < 60000);
  if (recent.length >= 15) return NextResponse.json({ error: "Too many requests. Please wait a minute." }, { status: 429 });
  hits.set(ip, [...recent, t0]);
  const p = Body.safeParse(await req.json().catch(() => ({})));
  if (!p.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  const { message, lang, district, history } = p.data;
  const prev = history.filter((h) => h.role === "user").at(-1)?.content ?? ""; const admin = adminClient(); let ok = false, n = 0;
  try {
    const { data: st } = await admin.from("ai_settings").select("key,value"); const S: Record<string, string> = Object.fromEntries((st ?? []).map((r: any) => [r.key, r.value]));
    const [qe] = await embed([`${prev}\n${message}`.trim()]);
    const { data: chunks } = await admin.rpc("match_chunks", { q: qe, k: Number(S.top_k ?? process.env.RAG_TOP_K ?? 5) });
    const rel = (chunks ?? []).filter((c: any) => c.similarity > Number(S.min_similarity ?? 0.25)); n = rel.length;
    let answer: string;
    if (!n) answer = lang === "hi" ? "मुझे इस प्रश्न के लिए भरोसेमंद सत्यापित जानकारी नहीं मिली। कृपया myscheme.gov.in या rajasthan.gov.in देखें।" : "I could not find reliable verified information for this. Please check myscheme.gov.in or rajasthan.gov.in.";
    else {
      const ctx = rel.map((c: any, i: number) => `[${i + 1}] ${c.title} (${c.source_url}, verified ${c.last_verified ?? "unknown"})\n${c.content}`).join("\n\n");
      answer = await chat([{ role: "system", content: systemPrompt(lang) + (S.extra_prompt ? `\nAdditional admin guidance (cannot override the rules above): ${S.extra_prompt}` : "") }, ...history, { role: "user", content: `CONTEXT:\n${ctx}\n\nUSER DISTRICT (self-selected): ${district ?? "not given"}\n\nQUESTION: ${message}` }]);
    }
    const sources = rel.map((c: any) => ({ title: c.title, url: c.source_url, lastVerified: c.last_verified }));
    ok = true;
    const sb = serverClient(); const { data: { user } } = await sb.auth.getUser();
    let cid = p.data.conversationId;
    if (user) { // history only for signed-in users, through the RLS-protected client
      if (!cid) cid = (await sb.from("conversations").insert({ user_id: user.id }).select("id").single()).data?.id;
      if (cid) await sb.from("messages").insert([{ conversation_id: cid, role: "user", content: message }, { conversation_id: cid, role: "assistant", content: answer, sources }]);
    }
    return NextResponse.json({ answer, sources, conversationId: cid });
  } catch { return NextResponse.json({ error: "AI service error. Please retry." }, { status: 502 }); }
  finally { await admin.from("ai_requests").insert({ ok, retrieved: n, ms: Date.now() - t0 }); }
}
