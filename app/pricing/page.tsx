import Link from "next/link";
import { Check } from "lucide-react";
import { Shell } from "@/components/landing/shell";

export const metadata = { title: "Pricing - Cuedelta" };

const tiers = [
  {
    name: "Starter", price: "Free", per: "forever, for your first event",
    features: ["1 project", "Starter crew of 5 agents", "150 starting credits", "1 seat", "Verified work email", "Today inbox & work board", "Shared memory"],
    cta: { label: "Start free", href: "/signup" }, hot: false,
  },
  {
    name: "Studio", price: "$49", per: "per agency / month",
    features: ["5 active projects", "5,000 credits / month", "3 seats included", "Custom agents", "Recap PDF & budget XLSX exports", "Email support"],
    cta: { label: "Start with Studio", href: "/signup" }, hot: true,
  },
  {
    name: "Agency", price: "$149", per: "per agency / month",
    features: ["Unlimited projects", "20,000 credits / month", "10 seats included", "Priority support", "Multiple managers & roles"],
    cta: { label: "Talk to us", href: "mailto:help@eventech.cloud?subject=Cuedelta%20Agency%20plan" }, hot: false,
  },
];

const faqs = [
  { q: "What is a credit?", a: "One credit meters one unit of agent work: a reply, a draft, a card. A web lookup is 1 extra credit. Every run shows its cost in the app, so a busy month never surprises you." },
  { q: "Can I pay annually?", a: "Yes. Annual billing gives you 2 months free on any paid plan: Studio is $490/year and Agency is $1,490/year." },
  { q: "Can I top up credits?", a: "Yes. Top-up packs never expire while your plan is active: 1,000 credits for $12, 5,000 for $50, or 20,000 for $180." },
  { q: "Need more seats?", a: "Extra seats are $9 per seat / month on Studio and Agency. Starter stays single-seat." },
  { q: "Can I self-host Cuedelta?", a: "Yes. Cuedelta will be open source under the MIT license. Self-hosting is free; the cloud plans above are the paid product." },
  { q: "Is my agency's data shared?", a: "No. Each agency is an isolated workspace with its own agents, memory and ledger. Your client data is never used to train models." },
  { q: "What happens when I run out of credits?", a: "Agents pause and tell you in the Today inbox. Upgrade or top up and they resume exactly where they stopped." },
];

export default function Pricing() {
  return (
    <Shell>
      <section className="max-w-7xl mx-auto px-5 md:px-10 pt-12 md:pt-20 pb-20">
        <p className="text-[13px] font-medium tracking-wide mx-acc text-center">Pricing</p>
        <h1 className="mt-3 text-4xl md:text-6xl font-semibold tracking-[-0.045em] leading-[1.02] text-center">Priced like a tool,<br />works like a team.</h1>
        <p className="mx-dim text-center max-w-xl mx-auto mt-5 mb-14">Start free, upgrade when your agency grows. Founding pricing while we are in early access.</p>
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
