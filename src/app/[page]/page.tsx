import { notFound } from "next/navigation";
const P: Record<string, [string, string]> = {
  about: ["About & How It Works", "GramSathi AI helps people in rural India, starting with Rajasthan, find government schemes and opportunities. Your question is matched against admin-verified documents; the AI explains them in simple Hindi or English and shows the source. If no verified source exists, it tells you instead of guessing. GramSathi AI is an independent project and is not affiliated with any government department."],
  "how-it-works": ["How It Works", "1. Ask a question in Hindi or English. 2. We search admin-verified documents. 3. The AI explains the answer and shows its sources. 4. You confirm and apply on the official channel."],
  faq: ["FAQ", "Is this an official government portal? No. Can it apply for me? No, it only guides you to the official channel. Is the information always verified? Only items showing a 'Verified Source' badge with a date; demo and pending items are labelled."],
  privacy: ["Privacy Policy", "We collect only your email for login and, if you are signed in, your chats, saved items and checklist progress, protected by row-level security. We do not ask for identity documents. Contact messages are stored for replies only."],
  terms: ["Terms & Conditions", "Information is provided for general guidance and may be incomplete or outdated. Always confirm on the official source. We are not liable for decisions made solely on this information."],
  disclaimer: ["Disclaimer", "GramSathi AI is independent and not affiliated with any government department. Final eligibility and approval are decided only by the relevant authority."],
};
export default function Page({ params }: { params: { page: string } }) {
  const p = P[params.page]; if (!p) notFound();
  return <article className="prose max-w-2xl"><h1 className="mb-3 text-2xl font-bold text-navy">{p[0]}</h1><p>{p[1]}</p></article>;
}
