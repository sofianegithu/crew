import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";

const lightVars: React.CSSProperties = {
  ["--bg" as string]: "#f6f3ed", ["--panel" as string]: "#fdfcf9", ["--panel-raised" as string]: "#efeae1",
  ["--border" as string]: "rgb(46 38 28 / 0.10)", ["--border-strong" as string]: "rgb(46 38 28 / 0.18)",
  ["--text" as string]: "#1f1c17", ["--text-dim" as string]: "#5f584c", ["--text-faint" as string]: "#968e7e",
  ["--accent" as string]: "#c45b38", ["--accent-soft" as string]: "rgb(196 91 56 / 0.11)", ["--ok" as string]: "#3f7a52",
};

export const metadata = { title: "Pricing - Cuedelta" };

const tiers = [
  {
    name: "Starter", price: "Free", per: "forever, for your first event",
    features: ["1 project", "Starter crew of 5 agents", "500 credits / month", "Today inbox & work board", "Shared memory"],
    cta: { label: "Start free", href: "/signup" }, hot: false,
  },
  {
    name: "Studio", price: "$49", per: "per agency / month",
    features: ["5 active projects", "5,000 credits / month", "Custom agents", "Recap PDF & budget XLSX exports", "Email support"],
    cta: { label: "Start with Studio", href: "/signup" }, hot: true,
  },
  {
    name: "Agency", price: "$149", per: "per agency / month",
    features: ["Unlimited projects", "20,000 credits / month", "Priority support", "Multiple managers & roles", "Self-host & enterprise options"],
    cta: { label: "Talk to us", href: "mailto:help@eventech.cloud?subject=Cuedelta%20Agency%20plan" }, hot: false,
  },
];

const faqs = [
  { q: "What is a credit?", a: "One credit meters one unit of agent work: a reply, a draft, a card. Every run shows its cost in the app, so a busy month never surprises you." },
  { q: "Can I self-host Cuedelta?", a: "Yes. Cuedelta will be open source under the MIT license, with a commercial license for paid self-hosted and enterprise features. Talk to us at help@eventech.cloud." },
  { q: "Is my agency's data shared?", a: "No. Each agency is an isolated workspace with its own agents, memory and ledger. Your client data is never used to train models." },
  { q: "What happens when I run out of credits?", a: "Agents pause and tell you in the Today inbox. Upgrade or top up and they resume exactly where they stopped." },
];

export default function Pricing() {
  return (
    <main style={lightVars} className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      <header className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <Link href="/" className="font-title text-xl leading-none tracking-tight">Cuedelta</Link>
        <nav className="flex items-center gap-2 text-sm">
          <Link href="/waitlist" className="hidden sm:inline px-3 py-2 text-dim hover:text-[var(--text)] transition">Early access</Link>
          <Link href="/login" className="px-3 py-2 text-dim hover:text-[var(--text)] transition">Log in</Link>
          <Link href="/signup" className="ml-1 px-4 py-2 rounded-lg bg-[var(--accent)] text-white font-medium hover:opacity-90 transition">Start free</Link>
        </nav>
      </header>

      <section className="max-w-6xl mx-auto px-6 pt-14 md:pt-20 pb-20">
        <p className="text-[11px] tracking-[0.28em] uppercase text-faint text-center mb-5">Pricing</p>
        <h1 className="font-title text-5xl md:text-6xl text-center leading-tight">Priced like a tool,<br />works like a team.</h1>
        <p className="text-dim text-center max-w-xl mx-auto mt-5 mb-16">Start free, upgrade when your agency grows. Founding pricing while we are in early access.</p>
        <div className="grid md:grid-cols-3 gap-5 items-stretch">
          {tiers.map((t) => (
            <div key={t.name} className={`panel rounded-2xl p-8 flex flex-col ${t.hot ? "border-2 border-[var(--accent)] relative" : ""}`}>
              {t.hot && <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] tracking-widest uppercase bg-[var(--accent)] text-white px-3 py-1 rounded-full">Most popular</span>}
              <h3 className="font-medium text-lg">{t.name}</h3>
              <p className="font-title text-4xl mt-3">{t.price}{t.price.startsWith("$") && <span className="text-base text-dim">/mo</span>}</p>
              <p className="text-xs text-faint mt-1">{t.per}</p>
              <ul className="text-sm text-dim space-y-2.5 mt-6 mb-8 flex-1">
                {t.features.map((f) => <li key={f} className="flex gap-2"><Check size={15} className="text-[var(--ok)] shrink-0 mt-0.5" />{f}</li>)}
              </ul>
              {t.cta.href.startsWith("mailto")
                ? <a href={t.cta.href} className="block text-center px-4 py-2.5 rounded-xl hairline font-medium text-sm hover:border-[var(--border-strong)] transition">{t.cta.label}</a>
                : <Link href={t.cta.href} className={`block text-center px-4 py-2.5 rounded-xl font-medium text-sm transition ${t.hot ? "bg-[var(--accent)] text-white hover:opacity-90" : "hairline hover:border-[var(--border-strong)]"}`}>{t.cta.label}</Link>}
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-6 pb-24">
        <h2 className="font-title text-3xl text-center mb-10">Questions</h2>
        <div className="space-y-4">
          {faqs.map((f) => (
            <div key={f.q} className="panel rounded-xl p-6">
              <h3 className="font-medium mb-1.5">{f.q}</h3>
              <p className="text-sm text-dim leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
        <p className="text-center text-xs text-faint mt-10">Something else? <a href="mailto:help@eventech.cloud" className="underline">help@eventech.cloud</a></p>
      </section>

      <footer className="border-t border-[var(--border)]">
        <div className="max-w-6xl mx-auto px-6 py-8 flex items-center justify-between text-xs text-faint">
          <Link href="/" className="font-title text-base">Cuedelta</Link>
          <p>Built by Eventech LLC</p>
          <Link href="/login" className="hover:text-[var(--text)] transition">Log in</Link>
        </div>
      </footer>
    </main>
  );
}
