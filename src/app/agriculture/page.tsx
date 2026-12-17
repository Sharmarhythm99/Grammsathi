import Link from "next/link";
const L = [["Ministry of Agriculture & Farmers Welfare", "https://agriwelfare.gov.in/"], ["myScheme", "https://www.myscheme.gov.in/"], ["Rajasthan Government", "https://rajasthan.gov.in/"]];
export default function Agri() {
  return (<div className="space-y-4"><h1 className="text-2xl font-bold text-navy">Agriculture Support</h1>
    <p className="card bg-gray-50 text-sm">General educational information only. No live mandi prices, weather or advisories are shown because no live data integration is connected.</p>
    <div className="grid gap-4 md:grid-cols-3">{[["Seasonal basics", "Rajasthan crops are commonly grouped into Kharif (monsoon) and Rabi (winter) seasons. Confirm crop choice with your local agriculture office."], ["Soil & irrigation", "Soil testing helps decide fertiliser use; drip and sprinkler methods generally save water in dry regions."], ["Schemes", "Browse verified farmer schemes in the Schemes section, filtered by Agriculture."]].map(([t, d]) => <div key={t} className="card"><h2 className="font-semibold text-brand">{t}</h2><p className="mt-1 text-sm">{d}</p></div>)}</div>
    <div className="flex gap-3"><Link className="btn" href="/chat">Ask the farmer assistant</Link><Link className="rounded-lg border px-4 py-2" href="/schemes?category=Agriculture">Agriculture schemes</Link></div>
    <ul className="list-disc pl-5 text-sm">{L.map(([t, u]) => <li key={u}><a className="text-brand underline" href={u} target="_blank" rel="noopener noreferrer">{t}</a></li>)}</ul></div>);
}
