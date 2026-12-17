import { serverClient } from "@/lib/supabase"; import Badge from "@/components/Badge"; import SaveButton from "@/components/SaveButton";
export const dynamic = "force-dynamic";
const TYPES = ["Government Job", "Skill Development", "Scholarship", "Entrepreneurship", "Training"];
export default async function Opps({ searchParams }: { searchParams: { q?: string; type?: string } }) {
  let qb = serverClient().from("opportunities").select("*").eq("state", "Rajasthan").order("created_at", { ascending: false }).limit(50);
  if (searchParams.q) qb = qb.ilike("title", `%${searchParams.q.replace(/[%,]/g, "")}%`);
  if (searchParams.type) qb = qb.eq("type", searchParams.type);
  const { data } = await qb;
  return (<div className="space-y-4"><h1 className="text-2xl font-bold text-navy">Rural Opportunities · Rajasthan</h1>
    <form className="flex gap-2"><input name="q" defaultValue={searchParams.q} placeholder="Search" className="input w-64" /><select name="type" defaultValue={searchParams.type ?? ""} className="input w-auto"><option value="">All types</option>{TYPES.map((t) => <option key={t}>{t}</option>)}</select><button className="btn">Filter</button></form>
    {!data?.length && <div className="card text-gray-500">No opportunities yet. Only admin-added, source-checked entries appear here.</div>}
    {data?.map((o) => <div key={o.id} className="card space-y-2"><div className="flex items-start justify-between"><h2 className="font-semibold">{o.title}</h2><SaveButton table="saved_opportunities" col="opportunity_id" id={o.id} /></div>
      <p className="text-sm text-gray-500">{o.type}{o.deadline && o.status === "verified" ? ` · Deadline ${o.deadline}` : ""}</p><p className="text-sm">{o.description}</p><Badge status={o.status} date={o.last_verified} />
      {o.official_url && <a className="block text-sm text-brand underline" href={o.official_url} target="_blank" rel="noopener noreferrer">Official link</a>}</div>)}</div>);
}
