import { NextResponse } from "next/server"; import { z } from "zod"; import { adminClient, requireAdmin } from "@/lib/supabase";
const B = z.object({ name: z.string().min(3), category: z.string().min(2), benefits: z.string().optional(), eligibility: z.string().optional(), application_process: z.string().optional(), official_url: z.string().url().optional().or(z.literal("")), source_url: z.string().url().optional().or(z.literal("")), audience: z.string().optional(), districts: z.string().optional(), status: z.enum(["demo", "pending", "verified"]), last_verified: z.string().optional(), documents: z.string().optional() });
const arr = (s?: string) => (s ?? "").split(",").map((x) => x.trim()).filter(Boolean);
export async function POST(req: Request) {
  const u = await requireAdmin(); if (!u) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const p = B.safeParse(await req.json().catch(() => ({}))); if (!p.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  const { documents, audience, districts, ...rest } = p.data; const db = adminClient();
  const { data, error } = await db.from("schemes").insert({ ...rest, official_url: rest.official_url || null, source_url: rest.source_url || null, last_verified: rest.last_verified || null, audience: arr(audience), districts: arr(districts) }).select("id").single();
  if (error || !data) return NextResponse.json({ error: "Save failed" }, { status: 500 });
  const names = (documents ?? "").split("\n").map((x) => x.trim()).filter(Boolean); if (names.length) await db.from("scheme_documents").insert(names.map((name) => ({ scheme_id: data.id, name })));
  await db.from("audit_log").insert({ actor: u.id, action: "scheme_add", detail: { name: p.data.name } }); return NextResponse.json({ ok: true });
}
