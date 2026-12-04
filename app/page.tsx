import Link from "next/link";
import { ArrowRight, Sun, Columns3, Brain, LayoutDashboard, Coins, FileDown } from "lucide-react";
import { Hero } from "@/components/landing/hero";
import { Logo } from "@/components/landing/logo";
import { Marquee, ScrollStatement, Spotlight } from "@/components/landing/fx";
import { Lift, MotionRoot, Reveal } from "@/components/landing/motion";
import { GithubLink } from "@/components/landing/github";
import { OpenSource } from "@/components/landing/open-source";
import { Nav } from "@/components/landing/nav";
import { Walkthrough } from "@/components/landing/walkthrough";

const features = [
  { icon: Sun, t: "Today inbox", d: "One queue of everything that needs you, across every project." },
  { icon: Columns3, t: "Work board", d: "Queued, working, needs you, done. The crew's work as it moves." },
  { icon: Brain, t: "Shared memory", d: "Briefs, budget lines, vendors and feedback, versioned and cited by every agent." },
  { icon: LayoutDashboard, t: "Boss cards", d: "Decisions with options, costs and a recommendation. Never a wall of text." },
  { icon: Coins, t: "Credit metering", d: "Every run is metered. You see what the crew costs, to the credit." },
  { icon: FileDown, t: "Client-ready exports", d: "Recap PDF and budget XLSX, generated from the project's real state." },
];

const btnPrimary = "block text-center px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white font-medium text-sm transition hover:opacity-90 active:scale-[0.98]";
const btnGhost = "block text-center px-4 py-2.5 rounded-xl hairline font-medium text-sm transition hover:border-[var(--border-strong)] active:scale-[0.98]";

export default function Landing() {
  return (
    <MotionRoot>
      <main className="min-h-dvh bg-[var(--bg)] text-[var(--text)] overflow-x-clip">
        <Nav />
        <Hero />

        <Marquee items={["Creative Director", "Budget & Vendors", "Run-of-Show", "Client Comms", "Boss", "Shared memory", "Decision cards", "Recap PDF", "Budget XLSX", "Open source"]} />

        <section className="max-w-5xl mx-auto px-5 sm:px-6 py-24 md:py-40">
          <ScrollStatement text="Agencies lose weeks to briefs, quotes and status emails. Cuedelta gives every event a crew that handles the chasing, so your team handles the room." />
        </section>
        <Walkthrough />

        {/* features */}
        <section id="features" className="max-w-6xl mx-auto px-5 sm:px-6 py-12 md:py-20">
          <Reveal className="text-center mb-10 md:mb-14">
            <h2 className="text-3xl md:text-5xl font-semibold tracking-[-0.03em]">Built for how events actually run</h2>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((f, i) => (
              <Reveal key={f.t} delay={(i % 3) * 0.08}>
                <Lift className="h-full"><Spotlight className="panel rounded-2xl p-6 h-full">
                  <span className="h-10 w-10 rounded-xl grid place-items-center bg-[var(--accent-soft)] text-[var(--accent)] mb-4"><f.icon size={18} /></span>
                  <h3 className="font-medium mb-1.5">{f.t}</h3>
                  <p className="text-sm text-dim leading-relaxed">{f.d}</p>
                </Spotlight></Lift>
              </Reveal>
            ))}
          </div>
        </section>

        <OpenSource />

        {/* pricing */}
        <section id="pricing" className="max-w-6xl mx-auto px-5 sm:px-6 py-12 md:py-20">
          <Reveal className="text-center mb-10 md:mb-14">
            <h2 className="text-3xl md:text-5xl font-semibold tracking-[-0.03em]">Pricing</h2>
            <p className="text-dim mt-3 max-w-xl mx-auto">Start free, upgrade when your agency grows. Founding pricing while we are in early access.</p>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-5 items-stretch">
            <Reveal className="h-full">
              <Lift className="panel rounded-2xl p-8 flex flex-col h-full">
                <h3 className="font-medium text-lg">Starter</h3>
                <p className="text-4xl font-semibold tracking-tight mt-3">Free</p>
                <p className="text-xs text-faint mt-1">forever, for your first event</p>
                <ul className="text-sm text-dim space-y-2.5 mt-6 mb-8 flex-1">
                  <li>1 project</li><li>Starter crew of 5 agents</li><li>500 credits / month</li><li>Today inbox &amp; work board</li><li>Shared memory</li>
                </ul>
                <Link href="/signup" className={btnGhost}>Start free</Link>
              </Lift>
            </Reveal>
            <Reveal delay={0.08} className="h-full">
              <Lift className="panel rounded-2xl p-8 flex flex-col h-full border-2 border-[var(--accent)] relative">
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] tracking-widest uppercase bg-[var(--accent)] text-white px-3 py-1 rounded-full">Most popular</span>
                <h3 className="font-medium text-lg">Studio</h3>
                <p className="text-4xl font-semibold tracking-tight mt-3">$49<span className="text-base text-dim font-normal">/mo</span></p>
                <p className="text-xs text-faint mt-1">per agency, billed monthly</p>
                <ul className="text-sm text-dim space-y-2.5 mt-6 mb-8 flex-1">
                  <li>5 active projects</li><li>5,000 credits / month</li><li>Custom agents</li><li>Recap PDF &amp; budget XLSX exports</li><li>Email support</li>
                </ul>
                <Link href="/signup" className={btnPrimary}>Start with Studio</Link>
              </Lift>
            </Reveal>
            <Reveal delay={0.16} className="h-full">
              <Lift className="panel rounded-2xl p-8 flex flex-col h-full">
                <h3 className="font-medium text-lg">Agency</h3>
                <p className="text-4xl font-semibold tracking-tight mt-3">$149<span className="text-base text-dim font-normal">/mo</span></p>
                <p className="text-xs text-faint mt-1">per agency, billed monthly</p>
                <ul className="text-sm text-dim space-y-2.5 mt-6 mb-8 flex-1">
                  <li>Unlimited projects</li><li>20,000 credits / month</li><li>Priority support</li><li>Multiple managers &amp; roles</li><li>Self-host &amp; enterprise options</li>
                </ul>
                <a href="mailto:help@eventech.cloud?subject=Agency%20plan" className={btnGhost}>Talk to us</a>
              </Lift>
            </Reveal>
          </div>
          <p className="text-center text-xs text-faint mt-8">Questions? Write to <a href="mailto:help@eventech.cloud" className="underline">help@eventech.cloud</a></p>
        </section>

        {/* final CTA */}
        <section className="max-w-6xl mx-auto px-5 sm:px-6 py-12 md:py-20">
          <Reveal>
            <div className="panel rounded-3xl p-10 md:p-16 text-center relative overflow-hidden">
              <div aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 80% at 50% 120%, var(--accent-soft), transparent)" }} />
              <h2 className="relative text-3xl md:text-5xl font-semibold tracking-[-0.03em] max-w-2xl mx-auto leading-[1.08]">Your next event gets a crew, not a chatbot.</h2>
              <p className="relative text-dim mt-4 max-w-md mx-auto">Free to start. Set up your agency and your first project in two minutes.</p>
              <Link href="/signup" className="relative group inline-flex items-center gap-2 mt-8 px-7 py-3.5 rounded-xl bg-[var(--accent)] text-white font-medium transition hover:opacity-90 active:scale-[0.98]">
                Start free <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </section>

        <footer className="border-t border-[var(--border)]">
          <div className="max-w-6xl mx-auto px-5 sm:px-6 py-8 flex flex-wrap items-center justify-between gap-4 text-xs text-faint">
            <Logo size={15} />
            <p>Built by Eventech LLC</p>
            <GithubLink className="hover:text-[var(--text)] transition" />
            <a href="mailto:help@eventech.cloud" className="hover:text-[var(--text)] transition">help@eventech.cloud</a>
            <Link href="/login" className="hover:text-[var(--text)] transition">Log in</Link>
          </div>
        </footer>
      </main>
    </MotionRoot>
  );
}
