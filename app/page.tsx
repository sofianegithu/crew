import Link from "next/link";
import { ArrowRight, Sun, Columns3, Brain, LayoutDashboard, Coins, FileDown } from "lucide-react";

/* The landing always renders in the light, warm editorial theme. */
const lightVars: React.CSSProperties = {
  ["--bg" as string]: "#f6f3ed",
  ["--panel" as string]: "#fdfcf9",
  ["--panel-raised" as string]: "#efeae1",
  ["--border" as string]: "rgb(46 38 28 / 0.10)",
  ["--border-strong" as string]: "rgb(46 38 28 / 0.18)",
  ["--text" as string]: "#1f1c17",
  ["--text-dim" as string]: "#5f584c",
  ["--text-faint" as string]: "#968e7e",
  ["--accent" as string]: "#c45b38",
  ["--accent-soft" as string]: "rgb(196 91 56 / 0.11)",
  ["--ok" as string]: "#3f7a52",
  ["--warn" as string]: "#a87614",
};

function Logo({ size = "text-xl" }: { size?: string }) {
  return <span className={`font-title ${size} leading-none tracking-tight`}>Crew</span>;
}

export default function Landing() {
  return (
    <main style={lightVars} className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      {/* nav */}
      <header className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <Logo />
        <nav className="flex items-center gap-2 text-sm">
          <a href="#how" className="hidden sm:inline px-3 py-2 text-dim hover:text-[var(--text)] transition">How it works</a>
          <a href="#product" className="hidden sm:inline px-3 py-2 text-dim hover:text-[var(--text)] transition">Product</a>
          <a href="#pricing" className="hidden sm:inline px-3 py-2 text-dim hover:text-[var(--text)] transition">Pricing</a>
          <Link href="/waitlist" className="hidden sm:inline px-3 py-2 text-dim hover:text-[var(--text)] transition">Early access</Link>
          <Link href="/login" className="px-3 py-2 text-dim hover:text-[var(--text)] transition">Log in</Link>
          <Link href="/signup" className="ml-1 px-4 py-2 rounded-lg bg-[var(--accent)] text-white font-medium hover:opacity-90 transition">
            Start free
          </Link>
        </nav>
      </header>

      {/* hero */}
      <section className="max-w-6xl mx-auto px-6 pt-14 md:pt-24 pb-16 text-center">
        <p className="text-[11px] tracking-[0.28em] uppercase text-faint mb-6">For event &amp; experiential agencies</p>
        <h1 className="font-title text-5xl md:text-7xl leading-[1.04] max-w-3xl mx-auto">
          A production crew that works while you sleep.
        </h1>
        <p className="mt-6 max-w-xl mx-auto text-dim text-lg leading-relaxed">
          Crew gives every event its own AI team: a Creative Director, Budget &amp; Vendors, Run-of-Show,
          Client Comms and a Boss. They draft, price and chase. You decide.
        </p>
        <div className="mt-10 flex items-center justify-center gap-3 flex-wrap">
          <Link href="/signup" className="px-6 py-3 rounded-xl bg-[var(--accent)] text-white font-medium hover:opacity-90 transition flex items-center gap-2">
            Start a project <ArrowRight size={16} />
          </Link>
          <a href="#product" className="px-6 py-3 rounded-xl hairline text-[var(--text)] font-medium hover:border-[var(--border-strong)] transition">
            See the product
          </a>
        </div>
      </section>

      {/* product preview: the Today inbox, rebuilt in CSS */}
      <section id="product" className="max-w-5xl mx-auto px-6 pb-24">
        <div className="panel rounded-2xl shadow-[0_24px_60px_-24px_rgb(46_38_28/0.25)] overflow-hidden text-left">
          <div className="border-b border-[var(--border)] px-6 py-4 flex items-center justify-between">
            <p className="font-title text-2xl">Today</p>
            <p className="text-xs text-faint">Lumen Gala 2026</p>
          </div>
          <div className="p-6 space-y-4 bg-[var(--bg)]">
            <div className="panel rounded-xl px-4 py-3 flex items-center justify-between gap-3">
              <p className="text-sm text-faint truncate">Give the crew an outcome &mdash; &ldquo;Lock the venue by Friday&rdquo;</p>
              <span className="px-3.5 py-1.5 rounded-lg bg-[var(--accent)] text-white text-xs font-medium shrink-0">Dispatch</span>
            </div>
            <p className="text-[10px] tracking-[0.18em] uppercase text-faint">Needs you &middot; 2</p>
            <div className="panel rounded-xl p-5 border-l-4 border-l-[var(--accent)]">
              <p className="text-[10px] uppercase tracking-wide text-faint mb-1.5">Decision &middot; from Boss</p>
              <p className="font-medium text-[15px]">Venue hold: confirm Dubai Opera by Dec 8</p>
              <div className="mt-3 panel-raised rounded-lg px-3.5 py-2.5 flex items-center justify-between gap-3">
                <p className="text-sm">Confirm Dubai Opera now <span className="ml-1 text-[10px] tracking-widest text-[var(--ok)]">RECOMMENDED</span></p>
                <span className="font-num text-[11px] text-faint shrink-0">85k AED</span>
              </div>
              <div className="mt-3 flex gap-2">
                <span className="px-4 py-1.5 rounded-lg bg-[var(--accent)] text-white text-xs font-medium">Accept</span>
                <span className="px-3 py-1.5 rounded-lg hairline text-xs text-dim">Dismiss</span>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm px-1">
              <span className="w-2 h-2 rounded-full bg-[var(--ok)] animate-pulse shrink-0" />
              <p className="text-dim"><b className="font-medium text-[var(--text)]">Creative Director</b> is drafting two concept directions</p>
            </div>
          </div>
        </div>
        <p className="text-center text-xs text-faint mt-4">The actual product, not a mockup aesthetic: this is the home screen your team opens every morning.</p>
      </section>

      {/* how it works */}
      <section id="how" className="max-w-6xl mx-auto px-6 pb-24">
        <h2 className="font-title text-4xl md:text-5xl text-center mb-14">How it works</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { n: "1", t: "Paste the client brief", d: "Name the event, drop in the brief, and a crew assembles in seconds: Creative Director, Budget & Vendors, Run-of-Show, Client Comms, and a Boss who keeps them honest." },
            { n: "2", t: "The crew works on its own", d: "Agents share one memory, hand work to each other, and keep going on a schedule, not just when you ask. No more re-explaining the project to a chatbot." },
            { n: "3", t: "You decide, in one inbox", d: "Decisions arrive with priced options and a recommendation. Risks arrive flagged. Client updates arrive drafted. Approve, revise or dismiss, and get on with your day." },
          ].map((s) => (
            <div key={s.n} className="panel rounded-2xl p-7">
              <p className="font-title text-3xl text-[var(--accent)] mb-4">{s.n}</p>
              <h3 className="font-medium text-lg mb-2">{s.t}</h3>
              <p className="text-sm text-dim leading-relaxed">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* features */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { icon: Sun, t: "Today inbox", d: "One queue of everything that needs you, across every project." },
            { icon: Columns3, t: "Work board", d: "Queued, working, needs you, done. The crew's work as it moves." },
            { icon: Brain, t: "Shared memory", d: "Briefs, budget lines, vendors and feedback, versioned and cited by every agent." },
            { icon: LayoutDashboard, t: "Boss cards", d: "Decisions with options, costs and a recommendation. Never a wall of text." },
            { icon: Coins, t: "Credit metering", d: "Every run is metered. You see what the crew costs, to the credit." },
            { icon: FileDown, t: "Client-ready exports", d: "Recap PDF and budget XLSX, generated from the project's real state." },
          ].map((f) => (
            <div key={f.t} className="panel rounded-xl p-6">
              <f.icon size={18} className="text-[var(--accent)] mb-3" />
              <h3 className="font-medium mb-1.5">{f.t}</h3>
              <p className="text-sm text-dim leading-relaxed">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* pricing */}
      <section id="pricing" className="max-w-6xl mx-auto px-6 pb-24">
        <h2 className="font-title text-4xl md:text-5xl text-center mb-4">Pricing</h2>
        <p className="text-dim text-center max-w-xl mx-auto mb-14">Start free, upgrade when your agency grows. Founding pricing while we are in early access.</p>
        <div className="grid md:grid-cols-3 gap-5 items-stretch">
          {/* Starter */}
          <div className="panel rounded-2xl p-8 flex flex-col">
            <h3 className="font-medium text-lg">Starter</h3>
            <p className="font-title text-4xl mt-3">Free</p>
            <p className="text-xs text-faint mt-1">forever, for your first event</p>
            <ul className="text-sm text-dim space-y-2.5 mt-6 mb-8 flex-1">
              <li>1 project</li>
              <li>Starter crew of 5 agents</li>
              <li>500 credits / month</li>
              <li>Today inbox &amp; work board</li>
              <li>Shared memory</li>
            </ul>
            <Link href="/signup" className="block text-center px-4 py-2.5 rounded-xl hairline font-medium text-sm hover:border-[var(--border-strong)] transition">Start free</Link>
          </div>
          {/* Studio */}
          <div className="panel rounded-2xl p-8 flex flex-col border-2 border-[var(--accent)] relative">
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] tracking-widest uppercase bg-[var(--accent)] text-white px-3 py-1 rounded-full">Most popular</span>
            <h3 className="font-medium text-lg">Studio</h3>
            <p className="font-title text-4xl mt-3">$49<span className="text-base text-dim">/mo</span></p>
            <p className="text-xs text-faint mt-1">per agency, billed monthly</p>
            <ul className="text-sm text-dim space-y-2.5 mt-6 mb-8 flex-1">
              <li>5 active projects</li>
              <li>5,000 credits / month</li>
              <li>Custom agents</li>
              <li>Recap PDF &amp; budget XLSX exports</li>
              <li>Email support</li>
            </ul>
            <Link href="/signup" className="block text-center px-4 py-2.5 rounded-xl bg-[var(--accent)] text-white font-medium text-sm hover:opacity-90 transition">Start with Studio</Link>
          </div>
          {/* Agency */}
          <div className="panel rounded-2xl p-8 flex flex-col">
            <h3 className="font-medium text-lg">Agency</h3>
            <p className="font-title text-4xl mt-3">$149<span className="text-base text-dim">/mo</span></p>
            <p className="text-xs text-faint mt-1">per agency, billed monthly</p>
            <ul className="text-sm text-dim space-y-2.5 mt-6 mb-8 flex-1">
              <li>Unlimited projects</li>
              <li>20,000 credits / month</li>
              <li>Priority support</li>
              <li>Multiple managers &amp; roles</li>
              <li>Self-host &amp; enterprise options</li>
            </ul>
            <a href="mailto:help@eventech.cloud?subject=Crew%20Agency%20plan" className="block text-center px-4 py-2.5 rounded-xl hairline font-medium text-sm hover:border-[var(--border-strong)] transition">Talk to us</a>
          </div>
        </div>
        <p className="text-center text-xs text-faint mt-8">Questions? Write to <a href="mailto:help@eventech.cloud" className="underline">help@eventech.cloud</a></p>
      </section>

      {/* final CTA */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="panel rounded-2xl p-10 md:p-16 text-center">
          <h2 className="font-title text-4xl md:text-5xl max-w-2xl mx-auto leading-tight">Your next event gets a crew, not a chatbot.</h2>
          <p className="text-dim mt-4 max-w-md mx-auto">Free to start. Set up your agency and your first project in two minutes.</p>
          <Link href="/signup" className="inline-flex items-center gap-2 mt-8 px-7 py-3.5 rounded-xl bg-[var(--accent)] text-white font-medium hover:opacity-90 transition">
            Start free <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <footer className="border-t border-[var(--border)]">
        <div className="max-w-6xl mx-auto px-6 py-8 flex items-center justify-between text-xs text-faint">
          <Logo size="text-base" />
          <p>Built by Eventech LLC</p>
          <a href="mailto:help@eventech.cloud" className="hover:text-[var(--text)] transition">help@eventech.cloud</a>
          <Link href="/login" className="hover:text-[var(--text)] transition">Log in</Link>
        </div>
      </footer>
    </main>
  );
}
