"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m, useInView, useReducedMotion } from "framer-motion";

const GLYPHS = "01<>/\\{}[]#$%*+=_".split("");
const ease = [0.22, 1, 0.36, 1] as const;

/** Wordmark that decodes from digital noise into its letters, then settles. */
export function DecodeWord({ parts }: { parts: { text: string; accent?: boolean }[] }) {
  const reduce = useReducedMotion();
  const full = parts.map((p) => p.text).join("");
  const [shown, setShown] = useState(reduce ? full : full.replace(/./g, " "));
  useEffect(() => {
    if (reduce) return;
    let frame = 0;
    const total = 34;
    const id = setInterval(() => {
      frame++;
      const settled = Math.floor((frame / total) * full.length);
      setShown(full.split("").map((c, i) => (i < settled ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join(""));
      if (frame >= total) { clearInterval(id); setShown(full); }
    }, 38);
    return () => clearInterval(id);
  }, [full, reduce]);
  let k = 0;
  return (
    <span aria-label={full}>
      {parts.map((p, pi) => {
        const slice = shown.slice(k, k + p.text.length);
        k += p.text.length;
        return <span key={pi} aria-hidden="true" className={p.accent ? "ed-acc" : ""}>{slice}</span>;
      })}
    </span>
  );
}

const LOG = [
  ["creative", "reading brief: Lumen Gala 2026, 400 guests", "ok"],
  ["creative", "drafting 2 concept directions", "ok"],
  ["budget", "requesting 3 AV quotes, StageRight 42k", "ok"],
  ["runofshow", "building timeline for 14 Dec", "ok"],
  ["comms", "drafting Friday client update", "ok"],
  ["boss", "venue hold expires Dec 10, flagging decision", "!"],
  ["boss", "waiting for you", "..."],
] as const;

/** A terminal strip that streams what the crew is doing. */
export function LiveLog() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-10% 0px" });
  const [n, setN] = useState(reduce ? LOG.length : 1);
  useEffect(() => {
    if (reduce || !inView) return;
    const id = setInterval(() => setN((v) => (v >= LOG.length + 3 ? 1 : v + 1)), 1100);
    return () => clearInterval(id);
  }, [reduce, inView]);
  const rows = LOG.slice(0, Math.min(n, LOG.length));
  return (
    <div ref={ref} className="font-num text-[12px] md:text-[13px] leading-6 border ed-line bg-[var(--ed-soft)] p-4 min-h-[212px]">
      <div className="flex justify-between ed-dim mb-2 text-[11px] uppercase tracking-[0.18em]"><span>crew.log</span><span>live <span className="ed-acc" style={{ animation: "ed-blink 1.2s steps(2) infinite" }}>●</span></span></div>
      <AnimatePresence initial={false}>
        {rows.map(([who, msg, st], i) => (
          <m.div key={i + who + msg} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35, ease }} className="flex gap-3 whitespace-nowrap overflow-hidden">
            <span className="ed-dim w-[88px] shrink-0">{String(i + 1).padStart(2, "0")} {who}</span>
            <span className="truncate flex-1">{msg}</span>
            <span className={st === "!" ? "ed-acc" : "ed-dim"}>{st}</span>
          </m.div>
        ))}
      </AnimatePresence>
      <span className="inline-block h-4 w-2 bg-[var(--ed-ink)] align-middle" style={{ animation: "ed-blink 1s steps(2) infinite" }} />
    </div>
  );
}

const AGENTS = ["Creative Director", "Budget & Vendors", "Run-of-Show", "Client Comms", "Boss"];

/** The Today panel: agents work in turn, then a decision lands. Sharp, mono, on paper. */
export function TodayPanel() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-15% 0px" });
  const [step, setStep] = useState(reduce ? 6 : 0);
  useEffect(() => {
    if (reduce || !inView) return;
    const id = setInterval(() => setStep((s) => (s >= 7 ? 0 : s + 1)), 1300);
    return () => clearInterval(id);
  }, [reduce, inView]);
  return (
    <div ref={ref} className="border ed-line bg-[var(--ed-bg)] shadow-[10px_10px_0_var(--ed-line)]">
      <div className="flex items-center justify-between px-4 h-10 border-b ed-line font-num text-[11px] uppercase tracking-[0.18em]">
        <span>Today · Lumen Gala 2026</span><span className="ed-acc">{step >= 6 ? "3 need you" : "crew working"}</span>
      </div>
      <ul>
        {AGENTS.map((a, i) => {
          const done = step > i + 1;
          const working = !done && step >= i + 1;
          return (
            <li key={a} className="grid grid-cols-[28px_1fr_auto] md:grid-cols-[36px_220px_1fr_90px] items-center gap-3 px-4 py-3 border-b ed-line last:border-b-0">
              <span className="font-num text-xs ed-dim">{String(i + 1).padStart(2, "0")}</span>
              <span className="font-medium text-sm md:text-base">{a}</span>
              <span className="hidden md:block h-[3px] bg-[var(--ed-soft)] relative overflow-hidden">
                <m.span className="absolute inset-y-0 left-0 bg-[var(--ed-acc)]" animate={{ width: done ? "100%" : working ? "72%" : "0%" }} transition={{ duration: working ? 1.2 : 0.4, ease: "easeOut" }} />
              </span>
              <span className="font-num text-[11px] uppercase tracking-wider text-right ed-dim">{done ? "done" : working ? "working" : "queued"}</span>
            </li>
          );
        })}
      </ul>
      <AnimatePresence>
        {step >= 6 && (
          <m.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease }} className="m-4 mt-0 border ed-line bg-[var(--ed-acc)] text-white p-4 flex items-center justify-between gap-4">
            <div><p className="font-num text-[11px] uppercase tracking-[0.18em] opacity-80">Decision</p><p className="font-medium mt-1">Confirm Dubai Opera by Dec 8</p></div>
            <span className="bg-[#111] px-4 py-2 text-sm whitespace-nowrap">Confirm →</span>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
