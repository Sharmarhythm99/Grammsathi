import { notFound } from "next/navigation"; import { serverClient } from "@/lib/supabase"; import Badge from "@/components/Badge"; import Checklist from "@/components/Checklist";
export const dynamic = "force-dynamic";
function Sec({ t, v }: { t: string; v?: string | null }) { return v ? <section><h2 className="font-semibold text-brand">{t}</h2><p className="whitespace-pre-wrap">{v}</p></section> : null; }
export default async function Scheme({ params }: { params: { id: string } }) {
  const sb = serverClient(); const { data: s } = await sb.from("schemes").select("*").eq("id", params.id).maybeSingle(); if (!s) notFound();
  const { data: docs } = await sb.from("scheme_documents").select("id,name").eq("scheme_id", s.id);
  const { data: { user } } = await sb.auth.getUser();
  const { data: chk } = user ? await sb.from("document_checklists").select("checked").eq("scheme_id", s.id).maybeSingle() : { data: null };
  return (<div className="space-y-4"><h1 className="text-2xl font-bold text-navy">{s.name}</h1><Badge status={s.status} date={s.last_verified} />
    <Sec t="Benefits" v={s.benefits} /><Sec t="Eligibility (general guidance only)" v={s.eligibility} /><Sec t="Application process" v={s.application_process} />
    {s.official_url && <a className="btn" href={s.official_url} target="_blank" rel="noopener noreferrer">Official website</a>}
    {s.source_url && <p className="text-sm">Source: <a className="underline" href={s.source_url} target="_blank" rel="noopener noreferrer">{s.source_url}</a></p>}
    <Checklist schemeId={s.id} docs={docs ?? []} initial={chk?.checked ?? []} />
    <p className="text-xs text-gray-500">Final eligibility is determined by the relevant authority.</p></div>);
}
