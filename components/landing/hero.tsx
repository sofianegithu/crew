"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Palette, Coins, ListChecks, MessageSquare, Crown, Star, Bell, FileCheck2 } from "lucide-react";
import { AnimatePresence, m, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { REPO_URL } from "@/lib/brand";
import { GithubMark } from "./github";
import { Magnetic } from "./fx";

const ease = [0.22, 1, 0.36, 1] as const;
const LINE1 = ["A", "production", "crew"];
const LINE2 = ["that", "works", "while", "you"];

const CREW = [
  { icon: Palette, name: "Creative Director", work: "Drafting two concept directions", done: "Two concepts ready", color: "var(--dept-creative)" },
  { icon: Coins, name: "Budget & Vendors", work: "Pricing AV, 3 quotes in", done: "Budget at 392k of 400k AED", color: "var(--dept-budget)" },
  { icon: ListChecks, name: "Run-of-Show", work: "Building the 14 Dec timeline", done: "Timeline v1 shared", color: "var(--dept-runofshow)" },
  { icon: MessageSquare, name: "Client Comms", work: "Writing the Friday update", done: "Update ready to review", color: "var(--dept-clientcomms)" },
  { icon: Crown, name: "Boss", work: "Checking the plan against the brief", done: "Flagged 1 decision for you", color: "var(--accent)" },
];

function Streaks() {
  const reduce = useReducedMotion();
  const layer = (angle: number, alpha: number, dur: number, shift: number) => ({
    background: `repeating-linear-gradient(${angle}deg, transparent 0 30px, color-mix(in srgb, var(--accent) ${alpha}%, transparent) 30px 62px, transparent 62px 104px, color-mix(in srgb, #e5a33a ${alpha - 6}%, transparent) 104px 126px, transparent 126px 150px, color-mix(in srgb, #7a6bd6 ${alpha - 10}%, transparent) 150px 170px, transparent 170px 230px)`,
    dur, shift,
  });
  const a = layer(115, 55, 20, -60);
  const b = layer(118, 40, 30, 50);
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {[a, b].map((l, i) => (
        <m.div
          key={i}
          className="absolute -right-[12%] -top-[14%] h-[130%] w-[78%] will-change-transform"
          style={{
            background: l.background,
            maskImage: "radial-gradient(ellipse 68% 62% at 78% 22%, black 8%, transparent 72%)",
            WebkitMaskImage: "radial-gradient(ellipse 68% 62% at 78% 22%, black 8%, transparent 72%)",
            filter: i ? "blur(6px)" : "blur(1px)",
            opacity: i ? 0.8 : 1,
          }}
          animate={reduce ? undefined : { x: [0, l.shift, 0] }}
          transition={{ duration: l.dur, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      <m.div
        className="absolute left-[8%] top-[18%] h-[420px] w-[420px] rounded-full opacity-60 blur-3xl"
        style={{ background: "radial-gradient(closest-side, color-mix(in srgb, var(--accent) 38%, transparent), transparent)" }}
        animate={reduce ? undefined : { scale: [1, 1.18, 1], x: [0, 40, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-[var(--bg)]" />
    </div>
  );
}

type Phase = number; // 0..CREW.length+1

function useDemo() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(reduce ? CREW.length + 1 : 0);
  useEffect(() => {
    if (reduce) { setStep(CREW.length + 1); return; }
    const id = setInterval(() => setStep((s) => (s >= CREW.length + 2 ? 0 : s + 1)), 1500);
    return () => clearInterval(id);
  }, [reduce]);
  return step as Phase;
}

function ProductMock() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const step = useDemo();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "start 0.25"] });
  const rotX = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [16, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0.94, 1]);
  const phoneY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [70, 0]);
  const chipY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-40, 20]);

  // pointer tilt
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 90, damping: 18 });
  const sy = useSpring(py, { stiffness: 90, damping: 18 });
  const ry = useTransform(sx, [-1, 1], [-4, 4]);
  const rx2 = useTransform(sy, [-1, 1], [3, -3]);

  const decision = step > CREW.length;
  return (
    <m.div
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.1, delay: 0.9, ease }}
      onMouseMove={(e) => {
        if (reduce) return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set(((e.clientX - r.left) / r.width) * 2 - 1);
        py.set(((e.clientY - r.top) / r.height) * 2 - 1);
      }}
      onMouseLeave={() => { px.set(0); py.set(0); }}
      className="relative mt-14 md:mt-20 max-w-5xl min-w-0 [perspective:1400px]"
    >
      <m.div style={{ rotateX: rotX, scale, rotateY: ry, translateZ: 0 }} className="origin-bottom will-change-transform">
        <m.div style={{ rotateX: rx2 }} className="rounded-2xl border border-[var(--border-strong)] bg-[var(--panel)] shadow-[0_60px_120px_-30px_rgb(196_91_56/0.35)] overflow-hidden md:mr-24 min-w-0">
          <div className="flex items-center gap-1.5 px-4 h-10 border-b border-[var(--border)] bg-[var(--panel-raised)]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#e0685a]/80" /><span className="h-2.5 w-2.5 rounded-full bg-[#d9a441]/80" /><span className="h-2.5 w-2.5 rounded-full bg-[#6fa87f]/80" />
            <span className="ml-4 text-[11px] text-faint">Lumen Gala 2026 · live</span>
            <span className="ml-auto flex items-center gap-1.5 text-[11px] text-[var(--ok)]"><span className="h-1.5 w-1.5 rounded-full bg-[var(--ok)] animate-pulse" />crew working</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-[200px_minmax(0,1fr)] min-h-[360px]">
            <div className="hidden md:block border-r border-[var(--border)] p-4 space-y-1 text-sm bg-[var(--panel-raised)]/50">
              {["Today", "Projects", "Credits", "Team", "Settings"].map((t, i) => (
                <div key={t} className={`px-3 py-1.5 rounded-lg flex items-center justify-between ${i === 0 ? "bg-[var(--panel)] hairline font-medium" : "text-dim"}`}>
                  {t}
                  {i === 0 && decision && <span className="h-5 min-w-5 px-1 rounded-full bg-[var(--accent)] text-white text-[10px] grid place-items-center">3</span>}
                </div>
              ))}
            </div>
            <div className="p-4 sm:p-6 text-left min-w-0">
              <ul className="space-y-2.5">
                {CREW.map((a, i) => {
                  const state = step > i + 1 ? "done" : step === i + 1 || (step === 0 && false) ? "working" : step > i ? "working" : "idle";
                  const done = step > i + 1;
                  const working = !done && step >= i + 1;
                  return (
                    <li key={a.name} className="flex items-center gap-3 text-sm min-w-0">
                      <span className="h-8 w-8 rounded-lg grid place-items-center shrink-0 transition-colors duration-500" style={{ background: `color-mix(in srgb, ${a.color} ${done || working ? 18 : 8}%, transparent)`, color: a.color }}><a.icon size={15} /></span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2"><span className="font-medium truncate">{a.name}</span></div>
                        <div className="h-4 relative overflow-hidden">
                          <AnimatePresence mode="wait" initial={false}>
                            <m.p key={done ? "d" : working ? "w" : "i"} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={{ duration: 0.3, ease }} className="text-dim text-[13px] truncate absolute inset-0">
                              {done ? a.done : working ? a.work : "Waiting"}
                            </m.p>
                          </AnimatePresence>
                        </div>
                      </div>
                      <div className="w-16 shrink-0 flex justify-end">
                        {done ? <Check size={15} className="text-[var(--ok)]" /> : working ? (
                          <div className="h-1 w-full rounded-full bg-[var(--panel-raised)] overflow-hidden">
                            <m.div key={step} className="h-full" style={{ background: a.color }} initial={{ width: "8%" }} animate={{ width: "92%" }} transition={{ duration: 1.4, ease: "easeOut" }} />
                          </div>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
              <AnimatePresence>
                {decision && (
                  <m.div
                    initial={{ opacity: 0, y: 18, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.55, ease }}
                    className="mt-5 rounded-xl border border-[color-mix(in_srgb,var(--accent)_45%,transparent)] p-4 bg-[var(--accent-soft)]"
                  >
                    <div className="flex items-center gap-2 text-[11px] text-faint"><span className="rounded-full hairline px-2 py-0.5 bg-[var(--panel)]">Decision</span> needs you</div>
                    <p className="mt-2 font-medium break-words">Venue hold: confirm Dubai Opera by Dec 8</p>
                    <p className="text-sm text-dim mt-1">Locks the 42k AV quote and keeps both concepts open.</p>
                    <span className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] text-white text-sm px-3 py-1.5 shadow-[0_0_0_4px_color-mix(in_srgb,var(--accent)_25%,transparent)]">Confirm now</span>
                  </m.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </m.div>

        {/* floating chips */}
        <m.div style={{ y: chipY }} className="hidden lg:flex absolute -left-10 top-24 items-center gap-2 rounded-xl hairline bg-[var(--panel)] px-3 py-2 text-xs shadow-xl animate-[float-y_6s_ease-in-out_infinite] motion-reduce:animate-none">
          <FileCheck2 size={14} className="text-[var(--ok)]" /> Recap PDF exported
        </m.div>
        <m.div style={{ y: chipY }} className="hidden lg:flex absolute right-52 -top-5 items-center gap-2 rounded-xl hairline bg-[var(--panel)] px-3 py-2 text-xs shadow-xl animate-[float-y_7s_ease-in-out_infinite_1s] motion-reduce:animate-none">
          <Bell size={14} className="text-[var(--accent)]" /> 3 things need you
        </m.div>

        <m.div
          style={{ y: phoneY }}
          className="hidden md:block absolute right-0 -bottom-10 w-[214px] rounded-[34px] border-[6px] border-[#1f1c17] bg-[var(--panel)] shadow-[0_40px_80px_-20px_rgb(60_40_20/0.55)] overflow-hidden"
        >
          <div className="mx-auto mt-2 h-5 w-20 rounded-full bg-[#1f1c17]" />
          <div className="p-4 pt-3 text-left">
            <p className="text-[10px] tracking-widest uppercase text-faint">Today</p>
            <p className="font-semibold mt-1 leading-tight">Venue hold: confirm Dubai Opera</p>
            <p className="text-xs text-dim mt-1.5">2 options, 1 recommended</p>
            <div className="mt-3 rounded-lg bg-[var(--accent)] text-white text-xs text-center py-2">Confirm now</div>
            <div className="mt-2 rounded-lg hairline text-xs text-center py-2 text-dim">Ask for 1-week extension</div>
            <div className="mt-4 h-1.5 rounded-full bg-[var(--panel-raised)] overflow-hidden"><m.div className="h-full bg-[var(--ok)]" animate={{ width: `${Math.min(100, step * 16)}%` }} transition={{ duration: 1, ease }} /></div>
            <p className="text-[10px] text-faint mt-1.5 mb-1">{Math.min(5, step)} of 5 agents done</p>
          </div>
        </m.div>
      </m.div>
    </m.div>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <Streaks />
      <div className="relative max-w-6xl mx-auto px-5 sm:px-6 pt-14 md:pt-24 pb-20 md:pb-32">
        <m.a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          className="inline-flex items-center gap-2 rounded-full hairline px-3.5 py-1.5 text-xs text-dim bg-[var(--panel)] hover:border-[var(--border-strong)] transition"
        >
          <GithubMark size={13} /> Open source on GitHub <ArrowRight size={12} />
        </m.a>

        <h1 className="mt-7 text-[46px] leading-[1.0] sm:text-6xl md:text-[84px] font-semibold tracking-[-0.045em] max-w-4xl">
          {[LINE1, LINE2].map((line, li) => (
            <span key={li} className="block">
              {line.map((w, i) => (
                <span key={i} className="inline-block overflow-hidden align-bottom pb-[0.1em]">
                  <m.span className="inline-block" initial={{ y: "110%", rotate: 4, opacity: 0 }} animate={{ y: "0%", rotate: 0, opacity: 1 }} transition={{ duration: 0.9, delay: 0.1 + (li * 3 + i) * 0.08, ease }}>
                    {w}&nbsp;
                  </m.span>
                </span>
              ))}
              {li === 1 && (
                <span className="inline-block overflow-hidden align-bottom pb-[0.1em]">
                  <m.span className="inline-block grad-text" initial={{ y: "110%", rotate: 4, opacity: 0 }} animate={{ y: "0%", rotate: 0, opacity: 1 }} transition={{ duration: 0.9, delay: 0.75, ease }}>
                    sleep.
                  </m.span>
                </span>
              )}
            </span>
          ))}
        </h1>

        <m.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.8, ease }} className="mt-7 max-w-xl text-dim text-base sm:text-lg leading-relaxed">
          Every event gets its own AI team: a Creative Director, Budget &amp; Vendors, Run-of-Show, Client Comms and a Boss. They draft, price and chase. You decide.
        </m.p>

        <m.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.95, ease }} className="mt-9 flex items-center gap-3 flex-wrap">
          <Magnetic>
            <Link href="/signup" className="group relative inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[var(--text)] text-[var(--bg)] font-medium overflow-hidden">
              <span aria-hidden="true" className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent" />
              <span className="relative">Start a project</span>
              <ArrowRight size={16} className="relative transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </Magnetic>
          <Magnetic>
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl hairline bg-[var(--panel)] font-medium">
              <Star size={15} /> Star on GitHub
            </a>
          </Magnetic>
        </m.div>

        <ProductMock />
      </div>
    </section>
  );
}
