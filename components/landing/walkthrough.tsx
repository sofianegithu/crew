"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m, useInView, useReducedMotion } from "framer-motion";
import { Check, FileText, Palette, Coins, ListChecks, MessageSquare, Crown } from "lucide-react";

const ease = [0.22, 1, 0.36, 1] as const;
const BRIEF = "Lumen Gala 2026. 400 guests, Dubai Opera, Dec 14. Budget 400k AED. Client wants a launch moment and a livestream.";

const STEPS = [
  { id: 0, n: "1", t: "Paste the brief", d: "Name the event and drop in the client brief." },
  { id: 1, n: "2", t: "The crew assembles", d: "Five agents share one memory and start working." },
  { id: 2, n: "3", t: "You decide", d: "Priced options and a recommendation, in one inbox." },
] as const;

const AGENTS = [
  { icon: Palette, name: "Creative Director", line: "Drafting two concept directions", color: "var(--dept-creative)" },
  { icon: Coins, name: "Budget & Vendors", line: "Pricing venue and AV, 3 quotes", color: "var(--dept-budget)" },
  { icon: ListChecks, name: "Run-of-Show", line: "Building the 14 Dec timeline", color: "var(--dept-runofshow)" },
  { icon: MessageSquare, name: "Client Comms", line: "Drafting the first client update", color: "var(--dept-clientcomms)" },
  { icon: Crown, name: "Boss", line: "Checking the plan against the brief", color: "var(--accent)" },
];

function Typed({ text, run }: { text: string; run: boolean }) {
  const [n, setN] = useState(run ? 0 : text.length);
  useEffect(() => {
    if (!run) { setN(text.length); return; }
    setN(0);
    const id = setInterval(() => setN((v) => (v >= text.length ? v : v + 2)), 28);
    return () => clearInterval(id);
  }, [text, run]);
  return <>{text.slice(0, n)}<span className="stream-caret" /></>;
}

function BriefStep({ animate }: { animate: boolean }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-xs text-faint"><FileText size={14} /> New project</div>
      <div className="panel rounded-xl p-4 text-[15px] leading-relaxed min-h-[116px]"><Typed text={BRIEF} run={animate} /></div>
      <m.div
        initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} transition={{ delay: animate ? 3 : 0 }}
        className="flex justify-end"
      >
        <m.span
          animate={animate ? { scale: [1, 1, 0.94, 1] } : undefined}
          transition={{ duration: 0.5, delay: 3.4 }}
          className="px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-sm font-medium"
        >
          Assemble crew
        </m.span>
      </m.div>
    </div>
  );
}

function CrewStep() {
  return (
    <ul className="space-y-2.5">
      {AGENTS.map((a, i) => (
        <m.li
          key={a.name}
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.15 + i * 0.22, ease }}
          className="panel rounded-xl px-4 py-3 flex items-center gap-3"
        >
          <span className="h-9 w-9 rounded-lg grid place-items-center shrink-0" style={{ background: `color-mix(in srgb, ${a.color} 16%, transparent)`, color: a.color }}>
            <a.icon size={17} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium truncate">{a.name}</span>
            <span className="block text-xs text-dim truncate">{a.line}</span>
          </span>
          <span className="h-2 w-2 rounded-full bg-[var(--ok)] animate-pulse shrink-0" />
        </m.li>
      ))}
    </ul>
  );
}

function DecideStep({ animate }: { animate: boolean }) {
  const [done, setDone] = useState(!animate);
  useEffect(() => {
    if (!animate) return;
    setDone(false);
    const id = setTimeout(() => setDone(true), 2600);
    return () => clearTimeout(id);
  }, [animate]);
  return (
    <div className="space-y-3">
      <p className="text-[10px] tracking-[0.18em] uppercase text-faint">Needs you &middot; 1</p>
      <m.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.6, ease }}
        className="panel rounded-xl p-5 border-l-4 border-l-[var(--accent)]"
      >
        <p className="text-[10px] uppercase tracking-wide text-faint mb-1.5">Decision &middot; from Boss</p>
        <p className="font-medium text-[15px]">Venue hold: confirm Dubai Opera by Dec 8</p>
        <div className="mt-3 panel-raised rounded-lg px-3.5 py-2.5 flex items-center justify-between gap-3">
          <p className="text-sm">Confirm Dubai Opera now <span className="ml-1 text-[10px] tracking-widest text-[var(--ok)]">RECOMMENDED</span></p>
          <span className="font-num text-[11px] text-faint shrink-0">85k AED</span>
        </div>
        <div className="mt-3 flex items-center gap-2 h-9">
          <AnimatePresence mode="wait" initial={false}>
            {done ? (
              <m.span key="ok" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="inline-flex items-center gap-1.5 text-sm text-[var(--ok)] font-medium">
                <Check size={16} /> Accepted. Run-of-Show is updating the timeline.
              </m.span>
            ) : (
              <m.span key="btns" exit={{ opacity: 0 }} className="flex gap-2">
                <m.span animate={animate ? { scale: [1, 1, 0.92, 1] } : undefined} transition={{ duration: 0.4, delay: 2.1 }} className="px-4 py-1.5 rounded-lg bg-[var(--accent)] text-white text-xs font-medium">Accept</m.span>
                <span className="px-3 py-1.5 rounded-lg hairline text-xs text-dim">Dismiss</span>
              </m.span>
            )}
          </AnimatePresence>
        </div>
      </m.div>
    </div>
  );
}

export function Walkthrough() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.35 });
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [manual, setManual] = useState(false);

  useEffect(() => {
    if (!inView || reduce || manual) return;
    const id = setTimeout(() => setStep((s) => (s + 1) % 3), step === 0 ? 6200 : 5200);
    return () => clearTimeout(id);
  }, [inView, reduce, manual, step]);

  const animate = inView && !reduce;

  return (
    <section id="how" className="max-w-6xl mx-auto px-5 sm:px-6 py-16 md:py-24" ref={ref}>
      <div className="text-center mb-10 md:mb-14">
        <h2 className="text-3xl md:text-5xl font-semibold tracking-[-0.03em]">From brief to decisions in minutes</h2>
        <p className="mt-3 text-dim max-w-lg mx-auto">The real product, in three steps. Tap a step to jump to it.</p>
      </div>
      <div className="grid md:grid-cols-[320px_1fr] gap-6 md:gap-10 items-start">
        <div className="flex md:flex-col gap-2 overflow-x-auto md:overflow-visible -mx-1 px-1 pb-1">
          {STEPS.map((s) => {
            const active = s.id === step;
            return (
              <button
                key={s.id}
                onClick={() => { setStep(s.id); setManual(true); }}
                className={`relative text-left rounded-xl px-4 py-3.5 shrink-0 md:shrink min-w-[220px] md:min-w-0 transition-colors ${active ? "bg-[var(--panel)] hairline" : "hover:bg-[var(--panel-raised)]"}`}
                aria-current={active}
              >
                <span className="flex items-center gap-3">
                  <span className={`h-6 w-6 rounded-full grid place-items-center text-xs font-medium transition-colors ${active ? "bg-[var(--accent)] text-white" : "hairline text-dim"}`}>{s.n}</span>
                  <span className="font-medium text-[15px]">{s.t}</span>
                </span>
                <span className="block mt-1.5 pl-9 text-sm text-dim">{s.d}</span>
                {active && !manual && !reduce && (
                  <m.span key={`p${step}`} className="absolute left-4 right-4 bottom-1 h-[2px] origin-left rounded bg-[var(--accent)]" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: step === 0 ? 6.2 : 5.2, ease: "linear" }} />
                )}
              </button>
            );
          })}
        </div>

        <div className="panel rounded-2xl overflow-hidden shadow-[0_30px_80px_-30px_rgb(0_0_0/0.35)]">
          <div className="border-b border-[var(--border)] px-5 py-3 flex items-center justify-between bg-[var(--panel)]">
            <span className="flex gap-1.5" aria-hidden="true">
              <i className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]" /><i className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]" /><i className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]" />
            </span>
            <span className="text-xs text-faint">Lumen Gala 2026</span>
            <span className="w-10" />
          </div>
          <div className="p-5 sm:p-6 bg-[var(--bg)] min-h-[340px] sm:min-h-[380px]">
            <AnimatePresence mode="wait" initial={false}>
              <m.div key={step} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease }}>
                {step === 0 && <BriefStep animate={animate} />}
                {step === 1 && <CrewStep />}
                {step === 2 && <DecideStep animate={animate} />}
              </m.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
