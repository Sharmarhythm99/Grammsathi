import Link from "next/link"; import { serverClient } from "@/lib/supabase"; import Badge from "@/components/Badge";
export const dynamic = "force-dynamic";
const CATS = ["Agriculture", "Education", "Healthcare", "Financial Assistance", "Employment", "Women Empowerment", "Rural Development", "Entrepreneurship", "Housing"];
export default async function Schemes({ searchParams }: { searchParams: { q?: string; category?: string; district?: string } }) {
  let qb = serverClient().from("schemes").select("id,name,category,benefits,status,last_verified").eq("state", "Rajasthan").order("name").limit(50);
  if (searchParams.q) qb = qb.ilike("name", `%${searchParams.q.replace(/[%,]/g, "")}%`);
  if (searchParams.category) qb = qb.eq("category", searchParams.category);
  if (searchParams.district) qb = qb.or(`districts.eq.{},districts.cs.{${searchParams.district.replace(/[^\w ]/g, "")}}`);
  const { data } = await qb;
  return (<div className="space-y-4"><h1 className="text-2xl font-bold text-navy">Government Schemes · Rajasthan</h1>
    <form className="flex flex-wrap gap-2"><input name="q" defaultValue={searchParams.q} placeholder="Search by name" className="input w-64" />
      <select name="category" defaultValue={searchParams.category ?? ""} className="input w-auto"><option value="">All categories</option>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
      <input name="district" defaultValue={searchParams.district} placeholder="District" className="input w-40" /><button className="btn">Filter</button></form>
    {!data?.length && <div className="card text-gray-500">No schemes found. Add schemes in the database; unverified entries are labelled as demo.</div>}
    <div className="grid gap-4 md:grid-cols-2">{data?.map((s) => <Link key={s.id} href={`/schemes/${s.id}`} className="card block hover:border-brand"><h2 className="font-semibold">{s.name}</h2><p className="text-sm text-gray-500">{s.category}</p><p className="my-2 line-clamp-2 text-sm">{s.benefits}</p><Badge status={s.status} date={s.last_verified} /></Link>)}</div></div>);
}
