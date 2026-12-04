"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, m, useInView, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";

type Shape = "circle" | "square" | "tri" | "cloud" | "hex";
type State = "queued" | "working" | "done";

export const TEAM: { name: string; role: string; shape: Shape; fill: string; task: string; kind: "creative" | "budget" | "show" | "comms" | "boss" }[] = [
  { name: "Creative Director", role: "Concepts, moodboards, decks", shape: "circle", fill: "var(--ed-acc)", task: "Drafting 2 concept directions", kind: "creative" },
  { name: "Budget & Vendors", role: "Quotes, riders, cost lines", shape: "square", fill: "var(--ed-ink)", task: "Requesting 3 AV quotes", kind: "budget" },
  { name: "Run-of-Show", role: "Timeline, cues, load-in", shape: "tri", fill: "#d9a441", task: "Building the load-in to show-day timeline", kind: "show" },
  { name: "Client Comms", role: "Updates, approvals, chasing", shape: "cloud", fill: "#8f6b55", task: "Writing the client update", kind: "comms" },
  { name: "Boss", role: "Reviews, risks, escalations", shape: "hex", fill: "#4a4540", task: "Checking the plan against the brief", kind: "boss" },
];

const ease = [0.22, 1, 0.36, 1] as const;

/** A flat, premium agent mark: one shape, two eyes, a state. */
export function Agent({ shape, fill: base, state, size = 88, reduce, soft }: { shape: Shape; fill: string; state: State; size?: number; reduce?: boolean | null; soft?: boolean }) {
  const gid = useId().replace(/:/g, "");
  const fill = soft ? `url(#g${gid})` : base;
  const ey = shape === "tri" ? 62 : shape === "cloud" ? 54 : 52;
  const eye = (x: number, right = false) =>
    soft && state === "working" ? (
      <ellipse cx={x} cy={ey + (right ? -5 : 0)} rx={right ? 5.4 : 4.8} ry={right ? 8 : 7.2} fill="#fff" opacity="0.94" />
    ) : state === "done" ? (
      <path d={`M${x - 5} ${ey + 2} Q${x} ${ey - 6} ${x + 5} ${ey + 2}`} stroke="#fbf8f1" strokeWidth="3.4" strokeLinecap="round" fill="none" />
    ) : state === "queued" ? (
      <rect x={x - 5} y={ey - 1.5} width="10" height="3.4" rx="1.7" fill="#fbf8f1" opacity="0.7" />
    ) : (
      <rect x={x - 3} y={ey - 8} width="6" height="16" rx="3" fill="#fbf8f1" />
    );
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true" className="overflow-visible">
      {soft && (
        <defs>
          <radialGradient id={`g${gid}`} cx="50%" cy="58%" r="62%">
            <stop offset="0%" stopColor={base} />
            <stop offset="62%" stopColor={base} />
            <stop offset="100%" stopColor={`color-mix(in srgb, ${base} 38%, #fff)`} />
          </radialGradient>
        </defs>
      )}
      <m.g
        animate={state === "working" && !reduce ? { y: [0, -3, 0] } : { y: 0 }}
        transition={state === "working" ? { duration: 1.6, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 }}
      >
        {shape === "circle" && <circle cx="50" cy="52" r="38" fill={fill} />}
        {shape === "square" && <rect x="13" y="14" width="74" height="74" rx="22" fill={fill} />}
        {shape === "tri" && <path d="M50 12 Q57 12 61 19 L89 71 Q95 86 78 86 L22 86 Q5 86 11 71 L39 19 Q43 12 50 12Z" fill={fill} />}
        {shape === "cloud" && (<rect x="10" y="22" width="80" height="64" rx="32" fill={fill} />)}
        {shape === "hex" && <polygon points="50,12 86,32 86,70 50,90 14,70 14,32" fill={fill} stroke={soft ? base : fill} strokeWidth="10" strokeLinejoin="round" />}
        <m.g animate={state === "working" && !reduce ? { x: [-3, 3, -3] } : { x: 0 }} transition={state === "working" ? { duration: 2.4, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 }}>
          {eye(shape === "tri" ? 41 : 38)}
          {eye(shape === "tri" ? 59 : 62, true)}
        </m.g>
      </m.g>
    </svg>
  );
}

export function useCycle(start = 0) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-10% 0px" });
  const [step, setStep] = useState(reduce ? 7 : start);
  useEffect(() => {
    if (reduce || !inView) return;
    const id = setInterval(() => setStep((s) => (s >= 8 ? 0 : s + 1)), 1400);
    return () => clearInterval(id);
  }, [reduce, inView]);
  const st = (i: number): State => (step > i + 1 ? "done" : step >= i + 1 ? "working" : "queued");
  return { ref, step, st, reduce };
}

const mono = "font-num uppercase tracking-[0.18em] text-[12px]";

export function Status({ s }: { s: State }) {
  return (
    <span className={`${mono} inline-flex items-center gap-1.5 ${s === "working" ? "ed-acc" : "ed-dim"}`}>
      <span className="inline-block size-1.5 rounded-full" style={{ background: s === "queued" ? "var(--ed-line)" : "var(--ed-acc)", animation: s === "working" ? "ed-blink 1s steps(2) infinite" : undefined }} />
      {s}
    </span>
  );
}

function AddSlot({ compact }: { compact?: boolean }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 border border-dashed ed-line ${compact ? "min-h-[200px]" : "min-h-[260px]"} ed-dim hover:text-[var(--ed-ink)] hover:border-[var(--ed-ink)] transition-colors`}>
      <span className="grid place-items-center size-12 rounded-full border border-current"><Plus size={18} /></span>
      <span className={mono}>Add agent</span>
    </div>
  );
}

function Footer({ step }: { step: number }) {
  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t ed-line pt-4">
      <span className={`${mono} ed-dim`}>5 agents · one shared memory · they work on their own</span>
      <AnimatePresence mode="wait">
        <m.span key={String(step >= 7)} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease }} className={`${mono} ${step >= 7 ? "ed-acc" : "ed-dim"}`}>
          {step >= 7 ? "3 decisions wait for you" : "crew working"}
        </m.span>
      </AnimatePresence>
    </div>
  );
}

/** Variant 1: characters on the paper, grouped by one project line. */
function GlyphTeam() {
  const { ref, step, st, reduce } = useCycle();
  return (
    <div ref={ref}>
      <div className="flex items-center gap-3 mb-8">
        <span className={`${mono} border ed-line px-3 py-1.5`}>Project · Lumen Gala 2026</span>
        <span className="flex-1 h-px bg-[var(--ed-line)]" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-6 gap-x-4 gap-y-10 [&>*]:min-w-0">
        {TEAM.map((a, i) => {
          const s = st(i);
          return (
            <div key={a.name} className="relative flex flex-col items-center text-center group">
              <div className="h-9 w-full flex items-end justify-center">
                <AnimatePresence>
                  {s === "working" && (
                    <m.span initial={{ opacity: 0, y: 6, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease }} className="hidden md:block text-[12px] leading-tight border ed-line bg-[var(--ed-bg)] px-2 py-1 max-w-[150px]">
                      {a.task}
                    </m.span>
                  )}
                </AnimatePresence>
              </div>
              <div className="mt-2 transition-transform duration-500 group-hover:-translate-y-1"><Agent shape={a.shape} fill={a.fill} state={s} size={104} reduce={reduce} /></div>
              <p className="mt-4 font-medium text-sm">{a.name}</p>
              <p className="ed-dim text-xs mt-0.5">{a.role}</p>
              <div className="mt-2"><Status s={s} /></div>
            </div>
          );
        })}
        <div className="col-span-2 md:col-span-1 self-center"><AddSlot compact /></div>
      </div>
      <Footer step={step} />
    </div>
  );
}

/** Variant 2: employee badges inside a project folder. */
function BadgeTeam() {
  const { ref, step, st, reduce } = useCycle();
  return (
    <div ref={ref}>
      <div className="inline-block border border-b-0 ed-line px-4 py-2 -mb-px relative z-10 bg-[var(--ed-bg)]"><span className={mono}>Lumen Gala 2026</span></div>
      <div className="border ed-line p-3 md:p-5 bg-[var(--ed-soft)]/40">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 [&>*]:min-w-0">
          {TEAM.map((a, i) => {
            const s = st(i);
            return (
              <m.div key={a.name} whileHover={{ y: -4 }} transition={{ duration: 0.25 }} className="bg-[var(--ed-bg)] border ed-line shadow-[5px_5px_0_var(--ed-line)] relative">
                <span aria-hidden="true" className="absolute left-1/2 -translate-x-1/2 top-2 h-1.5 w-8 rounded-full bg-[var(--ed-line)]" />
                <div className="grid place-items-center pt-9 pb-5 border-b ed-line" style={{ background: `radial-gradient(circle at 50% 70%, color-mix(in srgb, ${a.fill} 26%, transparent), transparent 70%), var(--ed-soft)` }}>
                  <Agent shape={a.shape} fill={a.fill} state={s} size={92} reduce={reduce} soft />
                </div>
                <div className="p-3">
                  <p className="font-medium text-sm leading-tight">{a.name}</p>
                  <p className="ed-dim text-xs mt-1">{a.role}</p>
                  <div className="mt-3 flex items-center justify-between"><Status s={s} /><span className={`${mono} ed-dim`}>0{i + 1}</span></div>
                  <p className="mt-2 text-[12px] ed-dim leading-snug min-h-[30px]">{s === "working" ? a.task : s === "done" ? "Done, report filed" : "Waiting its turn"}</p>
                </div>
              </m.div>
            );
          })}
          <AddSlot />
        </div>
        <Footer step={step} />
      </div>
    </div>
  );
}

export function AgentTeam({ variant }: { variant: "glyph" | "badge" }) {
  return variant === "glyph" ? <GlyphTeam /> : <BadgeTeam />;
}
