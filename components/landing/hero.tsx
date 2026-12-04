"use client";

import Link from "next/link";
import { ArrowRight, Check, Palette, Coins, ListChecks, MessageSquare, Crown, Star } from "lucide-react";
import { m } from "framer-motion";
import { REPO_URL } from "@/lib/brand";
import { GithubMark } from "./github";

const ease = [0.22, 1, 0.36, 1] as const;
const HEADLINE = ["A", "production", "crew", "that", "works", "while", "you", "sleep."];

const CREW = [
  { icon: Palette, name: "Creative Director", line: "Two concept directions drafted", color: "var(--dept-creative)", state: "done" },
  { icon: Coins, name: "Budget & Vendors", line: "Pricing AV, 3 quotes in", color: "var(--dept-budget)", state: "working" },
  { icon: ListChecks, name: "Run-of-Show", line: "Building the 14 Dec timeline", color: "var(--dept-runofshow)", state: "working" },
  { icon: MessageSquare, name: "Client Comms", line: "Friday update ready to review", color: "var(--dept-clientcomms)", state: "done" },
  { icon: Crown, name: "Boss", line: "Flagged one decision for you", color: "var(--accent)", state: "done" },
];

function Streaks() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <m.div
        className="absolute -right-[10%] -top-[10%] h-[120%] w-[75%] opacity-80 dark:opacity-60"
        style={{
          background:
            "repeating-linear-gradient(115deg, transparent 0 34px, color-mix(in srgb, var(--accent) 34%, transparent) 34px 70px, transparent 70px 118px, color-mix(in srgb, #e5a33a 30%, transparent) 118px 140px, transparent 140px 190px)",
          maskImage: "radial-gradient(ellipse 70% 65% at 75% 25%, black 10%, transparent 72%)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 65% at 75% 25%, black 10%, transparent 72%)",
          filter: "blur(1.5px)",
        }}
        animate={{ x: [0, -38, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[var(--bg)]" />
    </div>
  );
}

function ProductMock() {
  return (
    <m.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, delay: 0.9, ease }}
      className="relative mt-14 md:mt-20 max-w-5xl min-w-0"
    >
      {/* desktop window */}
      <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--panel)] shadow-[0_40px_90px_-30px_rgb(60_40_20/0.35)] overflow-hidden md:mr-24 min-w-0">
        <div className="flex items-center gap-1.5 px-4 h-10 border-b border-[var(--border)] bg-[var(--panel-raised)]">
          <span className="h-2.5 w-2.5 rounded-full bg-[#e0685a]/80" /><span className="h-2.5 w-2.5 rounded-full bg-[#d9a441]/80" /><span className="h-2.5 w-2.5 rounded-full bg-[#6fa87f]/80" />
          <span className="ml-4 text-[11px] text-faint">Lumen Gala 2026</span>
        </div>
        <div className="grid md:grid-cols-[210px_1fr] min-h-[330px]">
          <div className="hidden md:block border-r border-[var(--border)] p-4 space-y-1 text-sm bg-[var(--panel-raised)]/50">
            {["Today", "Projects", "Credits", "Team", "Settings"].map((t, i) => (
              <div key={t} className={`px-3 py-1.5 rounded-lg ${i === 0 ? "bg-[var(--panel)] hairline font-medium" : "text-dim"}`}>{t}</div>
            ))}
          </div>
          <div className="p-4 sm:p-6 text-left min-w-0">
            <p className="text-[11px] tracking-widest uppercase text-faint">Needs you · 3</p>
            <div className="mt-3 rounded-xl hairline p-4 bg-[var(--bg)]/50">
              <div className="flex items-center gap-2 text-[11px] text-faint"><span className="rounded-full hairline px-2 py-0.5">Decision</span> Lumen Gala 2026</div>
              <p className="mt-2 font-medium break-words">Venue hold: confirm Dubai Opera by Dec 8</p>
              <p className="text-sm text-dim mt-1">AV quote expires Dec 10. Confirming keeps every option open.</p>
              <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] text-white text-sm px-3 py-1.5">Confirm now <span className="text-[10px] opacity-80">recommended</span></div>
            </div>
            <ul className="mt-4 space-y-2">
              {CREW.map((a, i) => (
                <m.li
                  key={a.name}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.4 + i * 0.12, duration: 0.5, ease }}
                  className="flex items-center gap-3 text-sm"
                >
                  <span className="h-7 w-7 rounded-lg grid place-items-center" style={{ background: `color-mix(in srgb, ${a.color} 16%, transparent)`, color: a.color }}><a.icon size={14} /></span>
                  <span className="font-medium w-28 sm:w-36 shrink-0 truncate">{a.name}</span>
                  <span className="text-dim truncate">{a.line}</span>
                  {a.state === "working" ? (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[var(--ok)] animate-pulse" />
                  ) : (
                    <Check size={14} className="ml-auto text-[var(--ok)]" />
                  )}
                </m.li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* phone */}
      <m.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 1.15, ease }}
        className="hidden md:block absolute right-0 -bottom-8 w-[210px] rounded-[34px] border-[6px] border-[#1f1c17] bg-[var(--panel)] shadow-[0_30px_70px_-20px_rgb(60_40_20/0.5)] overflow-hidden"
      >
        <div className="mx-auto mt-2 h-5 w-20 rounded-full bg-[#1f1c17]" />
        <div className="p-4 pt-3 text-left">
          <p className="text-[10px] tracking-widest uppercase text-faint">Today</p>
          <p className="font-semibold mt-1 leading-tight">Venue hold: confirm Dubai Opera</p>
          <p className="text-xs text-dim mt-1.5">2 options, 1 recommended</p>
          <div className="mt-3 rounded-lg bg-[var(--accent)] text-white text-xs text-center py-2">Confirm now</div>
          <div className="mt-2 rounded-lg hairline text-xs text-center py-2 text-dim">Ask for 1-week extension</div>
          <div className="mt-4 h-1.5 rounded-full bg-[var(--panel-raised)] overflow-hidden"><m.div className="h-full bg-[var(--ok)]" initial={{ width: "10%" }} animate={{ width: "68%" }} transition={{ duration: 2.4, delay: 1.6, ease }} /></div>
          <p className="text-[10px] text-faint mt-1.5 mb-1">Creative Director working</p>
        </div>
      </m.div>
    </m.div>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <Streaks />
      <div className="relative max-w-6xl mx-auto px-5 sm:px-6 pt-14 md:pt-24 pb-16 md:pb-28">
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

        <h1 className="mt-7 text-[44px] leading-[1.02] sm:text-6xl md:text-[72px] font-semibold tracking-[-0.04em] max-w-4xl">
          {HEADLINE.map((w, i) => (
            <span key={i} className="inline-block overflow-hidden align-bottom pb-[0.08em]">
              <m.span className="inline-block" initial={{ y: "105%", opacity: 0 }} animate={{ y: "0%", opacity: 1 }} transition={{ duration: 0.8, delay: 0.1 + i * 0.07, ease }}>
                {w}&nbsp;
              </m.span>
            </span>
          ))}
        </h1>

        <m.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.7, ease }} className="mt-6 max-w-xl text-dim text-base sm:text-lg leading-relaxed">
          Every event gets its own AI team: a Creative Director, Budget &amp; Vendors, Run-of-Show, Client Comms and a Boss. They draft, price and chase. You decide.
        </m.p>

        <m.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.85, ease }} className="mt-9 flex items-center gap-3 flex-wrap">
          <m.span whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="inline-block">
            <Link href="/signup" className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--text)] text-[var(--bg)] font-medium">
              Start a project
              <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </m.span>
          <m.span whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="inline-block">
            <a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl hairline bg-[var(--panel)] font-medium">
              <Star size={15} /> Star on GitHub
            </a>
          </m.span>
        </m.div>

        <ProductMock />
      </div>
    </section>
  );
}
