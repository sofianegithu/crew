import Link from "next/link";
import { Check } from "lucide-react";
import { Shell } from "@/components/landing/shell";

export const metadata = { title: "Pricing - Cuedelta" };

const tiers = [
  {
    name: "Starter", price: "Free", per: "forever, for your first event",
    features: ["1 project", "A starter crew of up to 5 agents", "200 starting credits", "1 seat", "Today inbox & work board", "Shared memory"],
    cta: { label: "Start free", href: "/signup" }, hot: false,
  },
  {
    name: "Studio", price: "$49", per: "per agency / month",
    features: ["5 active projects", "5,000 credits / month", "3 seats included", "Custom agents", "Multiple managers & roles", "Recap PDF & budget XLSX exports", "Email support"],
    cta: { label: "Start with Studio", href: "/signup" }, hot: true,
  },
  {
    name: "Agency", price: "$149", per: "per agency / month",
    features: ["Unlimited projects", "20,000 credits / month", "10 seats included", "Everything in Studio"],
    cta: { label: "Talk to us", href: "mailto:help@eventech.cloud?subject=Cuedelta%20Agency%20plan" }, hot: false,
  },
];

const faqs = [
  { q: "What is a credit?", a: "One credit meters one unit of agent work: a reply, a draft, a card. Every run shows its cost in the app, so a busy month never surprises you." },
  { q: "Can I pay annually?", a: "Yes: annual billing gives you 2 months free on any paid plan. You can switch or cancel at the end of any term." },
  { q: "Can I top up credits?", a: "Yes. Top-up packs of $10, $25 and $50 are available to any plan, and they never expire while your workspace is active." },
  { q: "Need more seats?", a: "Extra seats are coming soon. For now each plan includes the seats listed above." },
  { q: "Can I self-host Cuedelta?", a: "Yes. Cuedelta is open source under the AGPL license. Self-hosting is free; the cloud plans above are the paid product." },
  { q: "Is my agency's data shared?", a: "No. Each agency is an isolated workspace with its own agents, memory and ledger. Your client data is never used to train models." },
  { q: "What happens when I run out of credits?", a: "Agents pause and post a note in the project room so nothing gets lost. After you upgrade, mention the agent again and it picks up from the room's context." },
];

export default function Pricing() {
  return (
    <Shell>
      <section className="max-w-7xl mx-auto px-5 md:px-10 pt-12 md:pt-20 pb-20">
        <p className="text-[13px] font-medium tracking-wide mx-acc text-center">Pricing</p>
        <h1 className="mt-3 text-4xl md:text-6xl font-semibold tracking-[-0.045em] leading-[1.02] text-center">Priced like a tool,<br />works like a team.</h1>
        <p className="mx-dim text-center max-w-xl mx-auto mt-5 mb-14">Start free, upgrade when your agency grows. Founding pricing while we are in early access.</p>
        <p className="text-center text-sm mx-dim -mt-8 mb-10">Pay annually and get 2 months free on Studio or Agency. Need more credits on any plan? Top up $10, $25 or $50, any time.</p>
        <div className="grid md:grid-cols-3 gap-5 items-stretch">
          {tiers.map((t) => (
            <div key={t.name} className={`mx-card p-8 flex flex-col relative ${t.hot ? "!border-[var(--mx-acc)] md:-translate-y-3" : ""}`}>
              {t.hot && <span className="absolute -top-3 left-8 text-[12px] font-semibold bg-[var(--mx-acc)] text-white px-3 py-1 rounded-full">Most popular</span>}
              <h3 className="font-semibold text-lg">{t.name}</h3>
              <p className="text-5xl font-semibold tracking-[-0.04em] mt-3">{t.price}{t.price.startsWith("$") && <span className="text-base mx-dim font-normal">/mo</span>}</p>
              <p className="text-sm mx-dim mt-1">{t.per}</p>
              <ul className="text-[15px] space-y-3 mt-7 mb-8 flex-1">
                {t.features.map((f) => <li key={f} className="flex gap-2.5"><Check size={17} className="mx-acc shrink-0 mt-0.5" />{f}</li>)}
              </ul>
              {t.cta.href.startsWith("mailto")
                ? <a href={t.cta.href} className="mx-btn mx-btn-ghost">{t.cta.label}</a>
                : <Link href={t.cta.href} className={`mx-btn ${t.hot ? "mx-btn-acc" : "mx-btn-ghost"}`}>{t.cta.label}</Link>}
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-5 md:px-10 pb-24">
        <h2 className="text-3xl md:text-4xl font-semibold tracking-[-0.04em] text-center mb-10">Questions</h2>
        <div className="space-y-4">
          {faqs.map((f) => (
            <div key={f.q} className="mx-card !shadow-none p-6">
              <h3 className="font-semibold mb-1.5">{f.q}</h3>
              <p className="text-[15px] mx-dim leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
        <p className="text-center text-sm mx-dim mt-10">Something else? <a href="mailto:help@eventech.cloud" className="underline">help@eventech.cloud</a></p>
      </section>
    </Shell>
  );
}
