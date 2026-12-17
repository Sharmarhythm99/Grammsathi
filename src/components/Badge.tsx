// Shown ONLY from real DB status.
export default function Badge({ status, date }: { status: string; date?: string | null }) {
  const m: Record<string, [string, string]> = { verified: ["Verified Source", "bg-green-100 text-green-800"], pending: ["Requires Official Confirmation", "bg-amber-100 text-amber-800"], demo: ["Demo data – not verified", "bg-gray-100 text-gray-700"] };
  const [t, c] = m[status] ?? m.demo; return <span className={`rounded-full px-2 py-1 text-xs ${c}`}>{t}{status === "verified" && date ? ` · ${date}` : ""}</span>;
}
