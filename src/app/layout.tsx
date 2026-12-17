import "./globals.css"; import Link from "next/link"; import Nav from "@/components/Nav";
export const metadata = { title: "GramSathi AI", description: "Your Trusted Digital Guide to Rural Opportunities and Essential Services." };
export default function Root({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>
    <Nav />
    <main className="mx-auto max-w-5xl p-6">{children}</main>
    <footer className="border-t p-6 text-center text-sm text-gray-500">GramSathi AI is an independent platform, not affiliated with any government department. Final eligibility is decided by the relevant authority. <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link> · <Link href="/disclaimer">Disclaimer</Link> · <Link href="/faq">FAQ</Link> · <Link href="/contact">Contact</Link></footer>
  </body></html>);
}
