"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { m, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUp, Paperclip } from "lucide-react";
import { Buddy } from "@/components/landing/buddy";
import { GithubMark } from "@/components/landing/github";
import { TEAM, useCycle } from "@/components/landing/team";
import { REPO_URL } from "@/lib/brand";

const ease = [0.22, 1, 0.36, 1] as const;

export function Ctas({ center }: { center?: boolean }) {
  return (
    <div className={`mt-8 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5 ${center ? "justify-center" : ""}`}>
      <Link href="/signup" className="group inline-flex items-center justify-center gap-2 rounded-full px-7 h-12 font-medium bg-[var(--mx-fg)] text-[var(--mx-bg)] hover:opacity-85 transition">Start a project <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></Link>
      <a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 h-12 px-2 font-medium mx-dim hover:text-[var(--mx-fg)] transition"><GithubMark /> Star on GitHub</a>
    </div>
  );
}

/** Stage: spotlight beams, five characters on a lit floor, working in turn. */
export function StageHero() {
  const { ref, st } = useCycle(3);
  return (
    <section ref={ref} className="relative overflow-hidden text-center pt-16 md:pt-24">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[760px] pointer-events-none">
        {[-1, 0, 1].map((d) => (
          <div key={d} className="mx-beam absolute left-1/2 top-[-120px] h-[900px] w-[320px] origin-top opacity-[var(--mx-beam)]" style={{ transform: `translateX(-50%) rotate(${d * 22}deg)`, animation: `mx-sweep ${9 + d * 2}s ease-in-out ${d}s infinite alternate`, background: "linear-gradient(to bottom, var(--mx-acc), transparent 78%)", clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)", filter: "blur(18px)" }} />
        ))}
      </div>
      <div className="relative px-5 md:px-10 max-w-7xl mx-auto">
        <p className="inline-flex items-center gap-2 mx-card !shadow-none !rounded-full px-3.5 py-1.5 text-[13px] font-medium"><span className="size-1.5 rounded-full bg-[var(--mx-acc)]" /> For event agencies and producers</p>
        <h1 className="mt-6 mx-auto max-w-5xl font-semibold tracking-[-0.05em] leading-[0.98] text-5xl md:text-[92px]">The digital crew behind <span className="mx-grad-text">every event.</span></h1>
        <p className="mx-dim mt-6 mx-auto max-w-2xl text-lg md:text-xl leading-relaxed">Hand over the client brief. Your agents draft concepts, chase vendor quotes, build the run-of-show and write the client update. You make the calls, from load-in to show day.</p>
        <Ctas center />
        <div className="relative mt-10 md:mt-14 mx-auto max-w-6xl">
          <div aria-hidden="true" className="absolute inset-x-[4%] bottom-6 md:bottom-10 h-24 md:h-40 rounded-[50%] opacity-80 blur-2xl" style={{ background: "radial-gradient(ellipse at center, color-mix(in srgb, var(--mx-acc) 55%, transparent), transparent 70%)" }} />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-7 md:bottom-12 h-px bg-[var(--mx-line)]" />
          <div className="relative grid grid-cols-5 items-end gap-0 md:gap-4 -mx-5 md:mx-0">
            {TEAM.map((a, i) => (
              <m.div key={a.name} initial={{ opacity: 0, y: 40, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.7, ease, delay: 0.15 + i * 0.09 }} className="flex flex-col items-center">
                <Buddy kind={a.kind} state={st(i)} size="100%" className="!h-auto aspect-square w-full scale-[1.12] md:scale-100" />
                <span className="mt-2 md:mt-3 rounded-full mx-card !shadow-none px-2 md:px-3 py-1 text-[10px] md:text-[13px] font-medium whitespace-nowrap">{a.name.split(" ")[0]}</span>
              </m.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const BRIEF = "Brand gala for 400 guests in Dubai, Dec 14. Budget AED 600k. I need concepts, AV vendors and a run-of-show.";

/** Studio: describe the event in a prompt box, the crew assembles. */
export function StudioHero() {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? BRIEF.length : 0);
  const [hold, setHold] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => {
      setN((v) => {
        if (v < BRIEF.length) return v + 1;
        setHold((h) => h + 1);
        return v;
      });
    }, 38);
    return () => clearInterval(id);
  }, [reduce]);
  useEffect(() => { if (hold > 160) { setN(0); setHold(0); } }, [hold]);
  const done = n >= BRIEF.length;
  const { ref, st } = useCycle(3);
  return (
    <section className="relative text-center pt-16 md:pt-24 px-5 md:px-10 max-w-7xl mx-auto">
      <p className="inline-flex items-center gap-2 mx-card !shadow-none !rounded-full px-3.5 py-1.5 text-[13px] font-medium"><span className="size-1.5 rounded-full bg-[var(--mx-acc)]" /> For event agencies and producers</p>
      <h1 className="mt-6 mx-auto max-w-4xl font-semibold tracking-[-0.05em] leading-[1] text-5xl md:text-8xl">Describe the event. <span className="mx-grad-text">Your crew does the rest.</span></h1>
      <p className="mx-dim mt-6 mx-auto max-w-2xl text-lg md:text-xl leading-relaxed">Concepts, vendor quotes, run-of-show and client updates, handled by digital employees. You make the calls, from load-in to show day.</p>
      <div className="mt-10 mx-auto max-w-3xl mx-card !rounded-[28px] p-4 md:p-5 text-left">
        <p className="text-[13px] font-medium mx-dim">New project</p>
        <p className="mt-2 min-h-[84px] md:min-h-[72px] text-lg md:text-xl leading-snug">{BRIEF.slice(0, n)}<span className="inline-block w-[2px] h-[1.1em] align-[-0.15em] ml-0.5 bg-[var(--mx-acc)]" style={{ animation: "ed-blink 1s steps(2) infinite" }} /></p>
        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[13px] mx-dim"><span className="grid place-items-center size-9 rounded-full border mx-ln"><Paperclip size={15} /></span><span className="hidden sm:inline rounded-full border mx-ln px-3 py-1.5">Gala</span><span className="hidden sm:inline rounded-full border mx-ln px-3 py-1.5">Dubai</span><span className="hidden sm:inline rounded-full border mx-ln px-3 py-1.5">AED 600k</span></div>
          <Link href="/signup" aria-label="Start project" className="grid place-items-center size-11 rounded-full text-white transition hover:scale-105" style={{ background: "var(--mx-grad)" }}><ArrowUp size={18} /></Link>
        </div>
      </div>
      <div ref={ref} className="mt-8 md:mt-10 mx-auto max-w-4xl min-h-[170px] md:min-h-[230px]">
        <div className="grid grid-cols-5 items-end gap-0 md:gap-5 -mx-5 md:mx-0">
          {TEAM.map((a, i) => (
            <m.div key={a.name} initial={false} animate={done ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 24, scale: 0.7 }} transition={{ duration: 0.55, ease, delay: done ? i * 0.1 : 0 }} className="flex flex-col items-center">
              <Buddy kind={a.kind} state={st(i)} size="100%" className="!h-auto aspect-square w-full scale-[1.12] md:scale-100" />
              <span className="mt-1 text-[10px] md:text-[13px] font-medium mx-dim whitespace-nowrap">{a.name.split(" ")[0]}</span>
            </m.div>
          ))}
        </div>
      </div>
      <Ctas center />
    </section>
  );
}

/** A believable product window: sidebar, decision inbox, production board. */
export function ProductWindow() {
  const decisions = [
    ["Confirm Dubai Opera by Dec 8", "StageRight AV, AED 42k, recommended. 2 other quotes attached.", "budget"],
    ["Pick a concept direction", "Aurora Table is the stronger donor moment. Gallery Night is cheaper.", "creative"],
    ["Approve client update", "Draft covers venue hold, AV quote and the Dec 14 load-in plan.", "comms"],
  ] as const;
  const cols: [string, ("creative" | "budget" | "show" | "comms" | "boss")[], string[]][] = [
    ["Queued", ["comms"], ["Chase caterer"]],
    ["Working", ["show", "budget"], ["Build load-in timeline", "Request 3 AV quotes"]],
    ["Needs you", ["budget"], ["Dubai Opera hold"]],
    ["Done", ["creative", "boss"], ["2 concept directions", "Plan check vs brief"]],
  ];
  return (
    <div className="mx-card overflow-hidden text-left">
      <div className="flex items-center gap-2 px-4 h-11 border-b mx-ln"><span className="size-2.5 rounded-full bg-[var(--mx-line)]" /><span className="size-2.5 rounded-full bg-[var(--mx-line)]" /><span className="size-2.5 rounded-full bg-[var(--mx-line)]" /><span className="ml-3 text-[13px] mx-dim">cuedelta / Lumen Gala 2026</span></div>
      <div className="grid md:grid-cols-[170px_1fr] [&>*]:min-w-0">
        <aside className="hidden md:block border-r mx-ln p-4 text-sm space-y-1">
          {["Today", "Projects", "Memory", "Credits", "Team"].map((t, i) => <p key={t} className={`rounded-lg px-3 py-2 ${i === 0 ? "bg-[var(--mx-card2)] font-medium" : "mx-dim"}`}>{t}{i === 0 && <span className="ml-2 rounded-full bg-[var(--mx-acc)] text-white text-[11px] px-1.5 py-0.5">3</span>}</p>)}
        </aside>
        <div className="p-4 md:p-6">
          <p className="text-sm font-semibold">Today · 3 need you</p>
          <div className="mt-3 grid lg:grid-cols-3 gap-3">
            {decisions.map(([t, d, k]) => (
              <div key={t} className="rounded-2xl border mx-ln p-4 bg-[var(--mx-card)]">
                <div className="flex items-center gap-2"><Buddy kind={k} state="queued" size={34} /><span className="text-[12px] mx-acc font-semibold uppercase tracking-wider">Decision</span></div>
                <p className="mt-2 font-semibold leading-snug">{t}</p>
                <p className="mt-1 text-[13px] mx-dim leading-snug">{d}</p>
                <div className="mt-3 flex gap-2"><span className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-white" style={{ background: "var(--mx-grad)" }}>Approve</span><span className="rounded-full border mx-ln px-3.5 py-1.5 text-[13px] font-medium">Ask why</span></div>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm font-semibold">Production board</p>
          <div className="mt-3 grid grid-cols-2 lg:grid-cols-4 gap-3">
            {cols.map(([name, ks, cards]) => (
              <div key={name} className="rounded-2xl bg-[var(--mx-card2)] p-3">
                <p className="text-[12px] font-semibold mx-dim uppercase tracking-wider">{name}</p>
                <div className="mt-2 space-y-2">{cards.map((c, i) => <div key={c} className="rounded-xl bg-[var(--mx-card)] border mx-ln p-2.5 flex items-center gap-2"><Buddy kind={ks[i] ?? ks[0]} state={name === "Done" ? "done" : name === "Working" ? "working" : "queued"} size={30} /><span className="text-[13px] leading-tight">{c}</span></div>)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
