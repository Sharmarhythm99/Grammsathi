import { NextResponse } from "next/server"; import { z } from "zod"; import { adminClient } from "@/lib/supabase";
const B = z.object({ name: z.string().min(1).max(100), email: z.string().email(), message: z.string().min(10).max(2000) });
const hits = new Map<string, number[]>();
export async function POST(req: Request) { const ip = req.headers.get("x-forwarded-for") ?? "local", now = Date.now(), r = (hits.get(ip) ?? []).filter((t) => now - t < 60000); if (r.length >= 3) return NextResponse.json({ error: "Too many requests" }, { status: 429 }); hits.set(ip, [...r, now]);
  const p = B.safeParse(await req.json().catch(() => ({}))); if (!p.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });
  const { error } = await adminClient().from("contact_messages").insert(p.data); return error ? NextResponse.json({ error: "Failed" }, { status: 500 }) : NextResponse.json({ ok: true }); }
