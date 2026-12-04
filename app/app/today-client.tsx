"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Send } from "lucide-react";
import { Buddy, type Kind } from "@/components/landing/buddy";

export function kindFor(name: string | null | undefined): Kind {
  const n = (name ?? "").toLowerCase();
  if (/budget|vendor|cost|procure/.test(n)) return "budget";
  if (/run|show|produc|timeline|logist/.test(n)) return "show";
  if (/client|comm|update|mail/.test(n)) return "comms";
  if (/boss|lead|manager/.test(n)) return "boss";
  return "creative";
}
const DEPT_KIND: Record<string, Kind> = { creative: "creative", budget: "budget", vendors: "budget", production: "show", comms: "comms", boss: "boss" };

export interface TodayCard {
  id: string;
  project_id: string;
  project_name: string;
  kind: string;
  department: string | null;
  severity: string | null;
  title: string;
  body: string | null;
  options: unknown;
  recommendation: string | null;
  created_at: string;
}

export interface WorkingItem {
  id: string;
  project_id: string;
  project_name: string;
  agent_name: string;
  status: string;
  created_at: string;
}

export interface DoneItem {
  id: string;
  text: string;
  sub?: string;
  at: string;
}

interface CardOption { id?: string; label?: string; title?: string; detail?: string; pros?: string; cons?: string; cost?: string; time?: string; }
const optTitle = (o: CardOption) => o.title ?? o.label ?? "Option";
const optSub = (o: CardOption) => [o.pros && `+ ${o.pros}`, o.cons && `- ${o.cons}`].filter(Boolean).join("  ");

const KIND_LABEL: Record<string, string> = { decision: "Decision", risk: "Risk", idea: "Idea" };

export function CommandBar({ projects, bossByProject }: { projects: { id: string; name: string }[]; bossByProject: Record<string, string> }) {
  const [text, setText] = useState("");
  const [pid, setPid] = useState(projects[0]?.id ?? "");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function dispatch() {
    const t = text.trim();
    if (!t || !pid) return;
    setState("sending");
    const res = await fetch(`/api/projects/${pid}/messages`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ body: t, agentId: bossByProject[pid] }),
    });
    setState(res.ok ? "sent" : "error");
    if (res.ok) setText("");
    setTimeout(() => setState("idle"), 6000);
  }

  if (projects.length === 0) return null;
  const safePid = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(pid) ? pid : "";
  return (
    <div>
      <div className="mx-card !rounded-full flex items-center gap-2 pl-5 pr-2 py-2 focus-within:!border-[var(--mx-acc)] focus-within:shadow-[0_0_0_4px_color-mix(in_srgb,var(--mx-acc)_20%,transparent)] transition">
        {projects.length > 1 && (
          <select value={pid} onChange={(e) => setPid(e.target.value)}
            className="bg-transparent text-[13px] font-medium mx-dim outline-none border-r mx-ln pr-2 mr-1 py-2 max-w-32">
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        )}
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") dispatch(); }}
          placeholder='Give the crew an outcome - e.g. "Lock the venue by Friday"'
          className="flex-1 min-w-0 bg-transparent outline-none text-base md:text-[15px] py-2.5 placeholder:text-[var(--mx-dim)]"
          aria-label="Give the crew an outcome"
        />
        <button onClick={dispatch} disabled={state === "sending" || !text.trim()}
          className="flex items-center gap-1.5 px-5 min-h-11 rounded-full text-sm font-semibold transition bg-[var(--mx-acc)] text-white hover:opacity-90 disabled:bg-[color-mix(in_srgb,var(--mx-acc)_16%,transparent)] disabled:text-[var(--mx-acc-text)]">
          <Send size={14} /> Dispatch
        </button>
      </div>
      {state === "sent" && (
        <p className="text-sm text-[var(--ok)] mt-3 px-2">
          Sent to the Boss. Work starts now and the answer lands in the room. <Link className="underline" href={`/app/projects/${safePid}`}>Open room</Link>
        </p>
      )}
      {state === "error" && <p className="text-sm text-[var(--danger)] mt-3 px-2">Could not dispatch. Try again.</p>}
    </div>
  );
}

export function NeedsYou({ cards: initial, isManager }: { cards: TodayCard[]; isManager: boolean }) {
  const [cards, setCards] = useState(initial);
  async function decide(id: string, action: string) {
    const prev = cards;
    setCards(cards.filter((c) => c.id !== id));
    const res = await fetch(`/api/cards/${id}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (!res.ok) setCards(prev);
  }

  if (cards.length === 0) {
    return <div className="mx-card !shadow-none p-8 flex items-center gap-5"><Buddy kind="boss" state="done" size={88} /><div><p className="font-semibold">All clear.</p><p className="text-[15px] mx-dim mt-1">Nothing needs you right now. The crew flags decisions, drafts and risks here.</p></div></div>;
  }
  return (
    <div className="space-y-3">
      {cards.map((c) => {
        const opts = Array.isArray(c.options) ? (c.options as CardOption[]) : [];
        return (
          <article key={c.id} className={`mx-card p-5 md:p-6 grid grid-cols-[56px_1fr] gap-4 ${c.severity === "high" ? "!border-[var(--danger)]" : ""}`}>
            <div className="pt-0.5"><Buddy kind={DEPT_KIND[c.department ?? ""] ?? "creative"} state="queued" size={56} /></div>
            <div className="min-w-0">
            <div className="flex items-center gap-2 text-[13px] mx-dim mb-1.5 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full font-semibold text-[var(--mx-acc)] bg-[color-mix(in_srgb,var(--mx-acc)_14%,transparent)]">{KIND_LABEL[c.kind] ?? c.kind}</span>
              <Link href={`/app/projects/${c.project_id}`} className="hover:underline">{c.project_name}</Link>
              <span suppressHydrationWarning>{new Date(c.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
            </div>
            <h3 className="font-semibold text-[17px] tracking-[-0.02em]">{c.title}</h3>
            {c.body && <p className="text-[15px] mx-dim mt-1 leading-snug">{c.body}</p>}
            {opts.length > 0 && (
              <div className="mt-3 space-y-2">
                {opts.map((o, i) => (
                  <div key={o.id ?? i} className="rounded-2xl bg-[var(--mx-card2)] px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium">
                        {optTitle(o)}
                        {c.recommendation && ((o.id && o.id === c.recommendation) || optTitle(o) === c.recommendation) && (
                          <span className="ml-2 text-[12px] font-semibold text-[var(--ok)]">Recommended</span>
                        )}
                      </p>
                      {(optSub(o) || o.detail) && <p className="text-[13px] mx-dim mt-0.5">{optSub(o) || o.detail}</p>}
                    </div>
                    <span className="tnum text-[13px] mx-dim shrink-0">{[o.cost, o.time].filter(Boolean).join(" / ")}</span>
                  </div>
                ))}
              </div>
            )}
            {isManager && (
              <div className="flex items-center gap-2 mt-4 flex-wrap">
                {opts.length > 0 || c.kind === "risk" ? (
                  <button onClick={() => decide(c.id, "accept")} className={c.kind === "risk" ? "px-5 min-h-10 rounded-full border border-[var(--mx-fg)] text-[var(--mx-fg)] text-sm font-semibold hover:bg-[var(--mx-card2)] transition" : "px-5 min-h-10 rounded-full bg-[var(--mx-acc)] text-white text-sm font-semibold hover:opacity-90 transition"}>
                    {c.kind === "risk" ? "Acknowledge" : "Accept"}
                  </button>
                ) : (
                  <button onClick={() => decide(c.id, "approve")} className="px-5 min-h-10 rounded-full bg-[var(--mx-acc)] text-white text-sm font-semibold hover:opacity-90 transition">Approve</button>
                )}
                {c.kind !== "risk" && opts.length === 0 && (
                  <button onClick={() => decide(c.id, "revise")} className="px-4 min-h-10 rounded-full hairline text-sm font-medium mx-dim hover:text-[var(--mx-fg)] transition">Revise</button>
                )}
                <button onClick={() => decide(c.id, "dismiss")} className="px-4 min-h-10 rounded-full hairline text-sm font-medium mx-dim hover:text-[var(--mx-fg)] transition">Dismiss</button>
                <Link href={`/app/projects/${c.project_id}/cards`} className="ml-auto text-[13px] mx-dim hover:text-[var(--mx-fg)] flex items-center gap-1">
                  Open in Cards <ArrowRight size={12} />
                </Link>
              </div>
            )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

export function WorkingNow({ items }: { items: WorkingItem[] }) {
  if (items.length === 0) {
    return <p className="text-[15px] mx-dim px-1">No agents running right now. Dispatch an outcome above to put the crew to work.</p>;
  }
  return (
    <ul className="space-y-2.5">
      {items.map((w) => (
        <li key={w.id} title={w.project_name} className={`mx-card !shadow-none flex items-center gap-3 pl-3 pr-4 py-2.5 ${w.status === "running" ? "mx-live" : ""}`}>
          <Buddy kind={kindFor(w.agent_name)} state={w.status === "running" ? "working" : "queued"} size={44} />
          <Link href={`/app/projects/${w.project_id}`} className="min-w-0 flex-1 truncate font-semibold hover:underline">{w.agent_name}</Link>
          <span className={`mx-chip ${w.status === "running" ? "mx-chip-live" : ""}`}>{w.status === "running" ? "Working" : "Queued"}</span>
          <span className="text-[13px] mx-dim tnum shrink-0" suppressHydrationWarning>
            {new Date(w.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function DoneToday({ items }: { items: DoneItem[] }) {
  if (items.length === 0) return <p className="text-[15px] mx-dim px-1">Nothing finished yet today.</p>;
  return (
    <ul className="space-y-2.5">
      {items.map((d) => (
        <li key={d.id} className="text-[15px] flex items-start gap-3">
          <span className="mt-0.5 grid place-items-center size-5 rounded-full bg-[color-mix(in_srgb,var(--ok)_18%,transparent)] text-[var(--ok)] shrink-0"><Check size={13} strokeWidth={3} /></span>
          <span className="min-w-0"><span className="block truncate mx-dim">{d.text}</span>{d.sub && <span className="block truncate text-[13px] mx-dim opacity-80">{d.sub}</span>}</span>
        </li>
      ))}
    </ul>
  );
}
