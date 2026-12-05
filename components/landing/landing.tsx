import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { DecodeWord, LiveLog, TodayPanel } from "@/components/landing/ed";
import { GithubLink, GithubMark } from "@/components/landing/github";
import { Logo } from "@/components/landing/logo";
import { Magnetic, Marquee, ScrollStatement, Spotlight } from "@/components/landing/fx";
import { MotionRoot, Reveal } from "@/components/landing/motion";
import { Nav } from "@/components/landing/nav";
import { AgentTeam } from "@/components/landing/team";
import { OpenSource } from "@/components/landing/open-source";
import { REPO_URL } from "@/lib/brand";

const steps = [
  ["01", "Brief", "Paste the client brief. The crew reads it once and shares one memory."],
  ["02", "Crew", "Five agents draft concepts, price vendors, build the run-of-show and the client update."],
  ["03", "Decide", "One inbox. Options with costs and a recommendation. You make the call."],
];

const features = [
  ["Today inbox", "One queue of everything that needs you, across every project."],
  ["Work board", "Queued, working, needs you, done. The crew's work as it moves."],
  ["Shared memory", "Briefs, budget lines, vendors and feedback, versioned and cited by every agent."],
  ["Decision cards", "Options, costs and a recommendation. Never a wall of text."],
  ["Credit metering", "Every run is metered. You see what the crew costs, to the credit."],
  ["Client-ready exports", "Recap PDF and budget XLSX, generated from the project's real state."],
];

const plans = [
  { n: "Starter", p: "Free", sub: "forever, for your first event", li: ["1 project", "A starter crew of up to 5 agents", "200 starting credits", "1 seat", "Today inbox & work board", "Shared memory"], cta: "Start free", href: "/signup" },
  { n: "Studio", p: "$49", per: "/mo", sub: "per agency, billed monthly", li: ["5 active projects", "5,000 credits / month", "3 seats included", "Custom agents", "Multiple managers & roles", "Recap PDF & budget XLSX exports", "Email support"], cta: "Start with Studio", href: "/signup", hot: true },
  { n: "Agency", p: "$149", per: "/mo", sub: "per agency, billed monthly", li: ["Unlimited projects", "20,000 credits / month", "10 seats included", "Everything in Studio"], cta: "Talk to us", href: "mailto:help@eventech.cloud?subject=Agency%20plan" },
];

const mono = "font-num uppercase tracking-[0.18em] text-[11px]";

export function Landing({ variant = "glyph" }: { variant?: "glyph" | "badge" }) {
  return (
    <MotionRoot>
      <main className="ed min-h-dvh overflow-x-clip">
        <Nav />

        {/* hero */}
        <section className="relative px-5 md:px-10 pt-8 md:pt-12 overflow-hidden">
          <div aria-hidden="true" className="absolute inset-0 ed-dots opacity-[0.18] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-full overflow-hidden pointer-events-none">
            <div className="absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-[var(--ed-acc)]/15 to-transparent motion-reduce:hidden" style={{ animation: "ed-scan 7s linear infinite" }} />
          </div>
          <div className={`relative flex justify-between ${mono}`}>
            <span className="flex items-center gap-2"><span className="ed-acc" style={{ animation: "ed-blink 1.4s steps(2) infinite" }}>●</span> 5 agents online</span>
            <span className="hidden md:inline">AI crews for event agencies · Open source</span>
          </div>
          <h1 className="relative mt-5 md:mt-8 font-semibold leading-[0.84] tracking-[-0.06em] text-[21vw] md:text-[17.5vw] -ml-[0.04em] select-none">
            <DecodeWord parts={[{ text: "Cue" }, { text: "delta", accent: true }]} />
          </h1>
          <div className="relative mt-8 md:mt-12 grid grid-cols-1 md:grid-cols-12 gap-6 border-t ed-line pt-6 [&>*]:min-w-0 pb-14 md:pb-20">
            <Reveal className="md:col-span-6">
              <p className="text-3xl md:text-5xl font-medium tracking-[-0.03em] leading-[1.05]">A production crew that works while you sleep. You only decide.</p>
              <p className="ed-dim mt-5 max-w-md leading-relaxed">Hire digital employees for every event. Add agents, group them into one project, and they work on their own: they draft, price and chase.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Magnetic><Link href="/signup" className="group inline-flex items-center gap-2 bg-[var(--ed-acc)] text-white px-6 py-3.5 font-medium">Start a project <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></Link></Magnetic>
                <Magnetic><a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border ed-line px-5 py-3.5 font-medium hover:bg-[var(--ed-ink)] hover:text-[var(--ed-bg)] transition"><Star size={15} /> Star on GitHub</a></Magnetic>
              </div>
            </Reveal>
            <Reveal delay={0.12} className="md:col-span-5 md:col-start-8"><LiveLog /></Reveal>
          </div>
        </section>

        <Marquee items={["creative_director", "budget_vendors", "run_of_show", "client_comms", "boss", "shared_memory", "decision_cards", "recap.pdf", "budget.xlsx", "open_source"]} />

        {/* team */}
        <section id="team" className="px-5 md:px-10 py-16 md:py-28 border-t ed-line">
          <Reveal>
            <p className={`${mono} ed-acc`}>Your digital team</p>
            <h2 className="mt-4 text-4xl md:text-6xl font-semibold tracking-[-0.045em] leading-[0.98] max-w-3xl">Add an agent. Group them. Let them work.</h2>
            <p className="ed-dim mt-5 max-w-xl leading-relaxed">Each agent is a digital employee with one job and its own memory. Put them in a project and they coordinate, work through the night and bring you decisions.</p>
          </Reveal>
          <div className="mt-12"><AgentTeam variant={variant} /></div>
        </section>

        {/* how */}
        <section id="how" className="border-b ed-line">
          {steps.map(([n, t, d]) => (
            <div key={n} className="group grid grid-cols-12 gap-4 px-5 md:px-10 py-7 md:py-10 border-b ed-line last:border-b-0 items-baseline transition-colors duration-300 hover:bg-[var(--ed-ink)] hover:text-[var(--ed-bg)]">
              <span className={`col-span-2 md:col-span-1 ${mono}`}>{n}</span>
              <span className="col-span-10 md:col-span-5 text-4xl md:text-7xl font-semibold tracking-[-0.045em]">{t}</span>
              <span className="col-span-12 md:col-span-5 md:col-start-7 md:text-lg opacity-80">{d}</span>
              <span className="hidden md:block col-span-1 text-right text-3xl transition-transform duration-300 group-hover:translate-x-2">→</span>
            </div>
          ))}
        </section>

        {/* product */}
        <section className="px-5 md:px-10 py-16 md:py-28 grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
          <Reveal className="md:col-span-4">
            <p className={`${mono} ed-acc`}>The product</p>
            <h2 className="mt-4 text-4xl md:text-6xl font-semibold tracking-[-0.045em] leading-[0.98]">Work happens. Decisions wait for you.</h2>
            <p className="ed-dim mt-5 leading-relaxed">Watch a brief turn into a priced recommendation. The crew runs in the background; Today shows only what needs a human.</p>
          </Reveal>
          <Reveal delay={0.1} className="md:col-span-7 md:col-start-6"><TodayPanel /></Reveal>
        </section>

        {/* statement */}
        <section className="px-5 md:px-10 py-16 md:py-32 border-t ed-line grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-9"><ScrollStatement text="Agencies lose weeks to briefs, quotes and status emails. Cuedelta gives every event a crew that handles the chasing, so your team handles the room." /></div>
          <div className="md:col-span-3 self-end space-y-2 font-num text-sm">
            {[["agents per event", "5"], ["decisions on today", "3"], ["source", "open"]].map(([k, v]) => (
              <div key={k} className="flex justify-between border-b ed-line pb-2"><span className="ed-dim">{k}</span><span>{v}</span></div>
            ))}
          </div>
        </section>

        {/* features */}
        <section id="features" className="border-t ed-line">
          <div className="px-5 md:px-10 pt-14 md:pt-20 pb-8"><p className={`${mono} ed-acc`}>Features</p><h2 className="mt-4 text-4xl md:text-6xl font-semibold tracking-[-0.045em]">Built for how events run</h2></div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 border-t ed-line">
            {features.map(([t, d], i) => (
              <Spotlight key={t} className="border-b ed-line sm:border-r ed-line p-6 md:p-8 min-h-[190px]">
                <p className={`${mono} ed-dim`}>{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-6 text-xl md:text-2xl font-semibold tracking-[-0.02em]">{t}</h3>
                <p className="ed-dim text-sm mt-2 leading-relaxed">{d}</p>
              </Spotlight>
            ))}
          </div>
        </section>

        <OpenSource />

        {/* pricing */}
        <section id="pricing" className="border-t ed-line">
          <div className="px-5 md:px-10 pt-14 md:pt-20 pb-8"><p className={`${mono} ed-acc`}>Pricing</p><h2 className="mt-4 text-4xl md:text-6xl font-semibold tracking-[-0.045em]">Priced like a tool</h2><p className="ed-dim mt-3 max-w-lg">Start free, upgrade when your agency grows. Founding pricing while we are in early access.</p></div>
          <div className="grid md:grid-cols-3 border-t ed-line">
            {plans.map((p) => (
              <div key={p.n} className={`p-6 md:p-8 flex flex-col border-b ed-line md:border-r ed-line ${p.hot ? "bg-[var(--ed-ink)] text-[var(--ed-bg)]" : ""}`}>
                <div className="flex items-center justify-between"><h3 className="font-medium text-lg">{p.n}</h3>{p.hot && <span className={`${mono} text-[var(--ed-acc)]`}>Most popular</span>}</div>
                <p className="text-5xl font-semibold tracking-[-0.04em] mt-4">{p.p}{p.per && <span className="text-base font-normal opacity-60">{p.per}</span>}</p>
                <p className="text-xs opacity-60 mt-1">{p.sub}</p>
                <ul className="text-sm space-y-2.5 mt-6 mb-8 flex-1 font-num">{p.li.map((l) => <li key={l}>+ {l}</li>)}</ul>
                <Link href={p.href} className={`text-center px-4 py-3 font-medium transition ${p.hot ? "bg-[var(--ed-acc)] text-white" : "border ed-line hover:bg-[var(--ed-ink)] hover:text-[var(--ed-bg)]"}`}>{p.cta}</Link>
              </div>
            ))}
          </div>
        </section>

        {/* cta + footer */}
        <section className="border-t ed-line px-5 md:px-10 pt-16 md:pt-28 overflow-hidden">
          <h2 className="text-4xl md:text-7xl font-semibold tracking-[-0.05em] leading-[0.95] max-w-4xl">Your next event gets a crew, not a chatbot.</h2>
          <div className="mt-8 flex flex-wrap gap-3">
            <Magnetic><Link href="/signup" className="group inline-flex items-center gap-2 bg-[var(--ed-acc)] text-white px-7 py-4 font-medium">Start free <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></Link></Magnetic>
            <Magnetic><a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 border ed-line px-6 py-4 font-medium"><GithubMark /> GitHub</a></Magnetic>
          </div>
          <p aria-hidden="true" className="mt-14 md:mt-20 font-semibold leading-[0.8] tracking-[-0.06em] text-[24vw] -ml-[0.04em] -mb-[0.06em] select-none">Cue<span className="ed-acc">delta</span></p>
        </section>
        <footer className="border-t ed-line">
          <div className="px-5 md:px-10 py-6 flex flex-wrap items-center justify-between gap-4 font-num text-[12px] uppercase tracking-[0.14em] ed-dim">
            <Logo size={14} />
            <p>Built by Eventech LLC</p>
            <GithubLink className="hover:text-[var(--ed-ink)] transition" />
            <a href="mailto:help@eventech.cloud" className="hover:text-[var(--ed-ink)] transition">help@eventech.cloud</a>
            <Link href="/login" className="hover:text-[var(--ed-ink)] transition">Log in</Link>
          </div>
        </footer>
      </main>
    </MotionRoot>
  );
}
