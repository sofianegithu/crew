"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { m } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;
const HEADLINE = "A production crew that works while you sleep.".split(" ");

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* ambient glow and grid, GPU-only transforms */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <m.div
          className="absolute left-1/2 top-[-18%] h-[560px] w-[900px] -translate-x-1/2 rounded-full opacity-70"
          style={{ background: "radial-gradient(closest-side, var(--accent-soft), transparent)" }}
          animate={{ scale: [1, 1.08, 1], x: ["-50%", "-46%", "-50%"] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />
        <div
          className="absolute inset-0 opacity-[0.5]"
          style={{
            backgroundImage:
              "linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "radial-gradient(ellipse 70% 60% at 50% 0%, black, transparent 75%)",
            WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 0%, black, transparent 75%)",
          }}
        />
      </div>

      <div className="relative max-w-6xl mx-auto px-5 sm:px-6 pt-16 md:pt-28 pb-10 text-center">
        <m.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          className="inline-flex items-center gap-2 rounded-full hairline px-3.5 py-1.5 text-xs text-dim bg-[var(--panel)]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--ok)]" />
          For event &amp; experiential agencies
        </m.p>

        <h1 className="mt-7 text-[40px] leading-[1.05] sm:text-6xl md:text-7xl font-semibold tracking-[-0.035em] max-w-4xl mx-auto">
          {HEADLINE.map((w, i) => (
            <span key={i} className="inline-block overflow-hidden align-bottom pb-[0.08em]">
              <m.span
                className="inline-block"
                initial={{ y: "105%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.1 + i * 0.07, ease }}
              >
                {w}&nbsp;
              </m.span>
            </span>
          ))}
        </h1>

        <m.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.7, ease }}
          className="mt-6 max-w-xl mx-auto text-dim text-base sm:text-lg leading-relaxed"
        >
          Every event gets its own AI team: a Creative Director, Budget &amp; Vendors, Run-of-Show, Client Comms and a
          Boss. They draft, price and chase. You decide.
        </m.p>

        <m.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.85, ease }}
          className="mt-9 flex items-center justify-center gap-3 flex-wrap"
        >
          <m.span whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="inline-block">
            <Link href="/signup" className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent)] text-white font-medium">
              Start a project
              <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </m.span>
          <m.span whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="inline-block">
            <a href="#how" className="inline-block px-6 py-3 rounded-xl hairline bg-[var(--panel)] font-medium">
              See how it works
            </a>
          </m.span>
        </m.div>

        <m.ul
          aria-label="The crew"
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 1.05 } } }}
          className="mt-12 flex flex-wrap items-center justify-center gap-2.5"
        >
          {["Creative Director", "Budget & Vendors", "Run-of-Show", "Client Comms", "Boss"].map((n, i) => (
            <m.li
              key={n}
              variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } }}
              whileHover={{ y: -3 }}
              className="inline-flex items-center gap-2 rounded-full hairline bg-[var(--panel)] px-3.5 py-1.5 text-xs text-dim"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--ok)] animate-pulse" style={{ animationDelay: `${i * 0.3}s` }} />
              {n}
            </m.li>
          ))}
        </m.ul>
      </div>
    </section>
  );
}
