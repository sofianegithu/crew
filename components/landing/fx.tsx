"use client";

import { useRef, type ReactNode, type MouseEvent } from "react";
import { m, useMotionValue, useSpring, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

/** Card with a soft light that follows the cursor. Pure CSS variables, no re-renders. */
export function Spotlight({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  function move(e: MouseEvent) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  }
  return (
    <div ref={ref} onMouseMove={move} className={`group relative overflow-hidden ${className}`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: "radial-gradient(260px circle at var(--mx,50%) var(--my,50%), color-mix(in srgb, var(--accent) 20%, transparent), transparent 70%)" }}
      />
      <div className="relative h-full">{children}</div>
    </div>
  );
}

/** Button wrapper that leans toward the cursor. */
export function Magnetic({ children, className = "" }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18 });
  const sy = useSpring(y, { stiffness: 220, damping: 18 });
  const ref = useRef<HTMLSpanElement>(null);
  function move(e: MouseEvent) {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.25);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.35);
  }
  function leave() { x.set(0); y.set(0); }
  return (
    <m.span ref={ref} onMouseMove={move} onMouseLeave={leave} style={{ x: sx, y: sy }} whileTap={{ scale: 0.96 }} className={`inline-block ${className}`}>
      {children}
    </m.span>
  );
}

/** Endless horizontal ticker. Paused for reduced motion. */
export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="relative overflow-hidden py-5 border-y border-[var(--border)] [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
      <div className="flex w-max gap-10 animate-[marquee_38s_linear_infinite] motion-reduce:animate-none">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10 text-sm tracking-wide text-faint whitespace-nowrap">
            {t}
            <span className="h-1 w-1 rounded-full bg-[var(--accent)]" />
          </span>
        ))}
      </div>
    </div>
  );
}

function Word({ word, range, progress }: { word: string; range: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return <m.span style={{ opacity }} className="inline-block mr-[0.28em]">{word}</m.span>;
}

/** A big statement whose words light up as you scroll past it. */
export function ScrollStatement({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");
  if (reduce) return <p className="text-3xl md:text-6xl font-semibold tracking-[-0.03em] leading-[1.1]">{text}</p>;
  return (
    <p ref={ref} className="text-3xl md:text-6xl font-semibold tracking-[-0.03em] leading-[1.1]">
      {words.map((w, i) => (
        <Word key={i} word={w} range={[i / words.length, (i + 1) / words.length]} progress={scrollYProgress} />
      ))}
    </p>
  );
}
