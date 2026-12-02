"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Send } from "lucide-react";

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
      <div className="panel flex items-center gap-2 pl-4 pr-2 py-2 focus-within:border-[var(--border-strong)] transition">
        {projects.length > 1 && (
          <select value={pid} onChange={(e) => setPid(e.target.value)}
            className="bg-transparent text-xs text-dim outline-none border-r border-[var(--border)] pr-2 mr-1 py-2 max-w-32">
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        )}
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") dispatch(); }}
          placeholder='Give the crew an outcome - e.g. "Lock the venue by Friday"'
          className="flex-1 min-w-0 bg-transparent outline-none text-sm py-2 placeholder:text-[var(--text-faint)]"
          aria-label="Give the crew an outcome"
        />
        <button onClick={dispatch} disabled={state === "sending" || !text.trim()}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-sm font-medium disabled:opacity-40 transition">
          <Send size={14} /> Dispatch
        </button>
      </div>
      {state === "sent" && (
        <p className="text-xs text-[var(--ok)] mt-2">
          Sent to the Boss. Work starts now and the answer lands in the room. <Link className="underline" href={`/app/projects/${safePid}`}>Open room</Link>
        </p>
      )}
      {state === "error" && <p className="text-xs text-[var(--danger)] mt-2">Could not dispatch. Try again.</p>}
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
    return <div className="panel p-6 text-sm text-dim">Nothing needs you right now. The crew flags decisions, drafts and risks here.</div>;
  }
  return (
    <div className="space-y-3">
      {cards.map((c) => {
        const opts = Array.isArray(c.options) ? (c.options as CardOption[]) : [];
        return (
          <article key={c.id} className={`panel p-5 ${c.severity === "high" ? "border-l-4 border-l-[var(--danger)]" : c.kind === "decision" ? "border-l-4 border-l-[var(--accent)]" : ""}`}>
            <div className="flex items-center gap-2 text-[11px] text-faint mb-2 flex-wrap">
              <span className="px-2 py-0.5 rounded-full hairline uppercase tracking-wide">{KIND_LABEL[c.kind] ?? c.kind}</span>
              <Link href={`/app/projects/${c.project_id}`} className="hover:underline">{c.project_name}</Link>
              <span suppressHydrationWarning>{new Date(c.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
            </div>
            <h3 className="font-medium text-[15px]">{c.title}</h3>
            {c.body && <p className="text-sm text-dim mt-1.5 leading-relaxed">{c.body}</p>}
            {opts.length > 0 && (
              <div className="mt-3 space-y-2">
                {opts.map((o, i) => (
                  <div key={o.id ?? i} className="panel-raised rounded-lg px-3.5 py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium">
                        {optTitle(o)}
                        {c.recommendation && ((o.id && o.id === c.recommendation) || optTitle(o) === c.recommendation) && (
                          <span className="ml-2 text-[10px] tracking-widest text-[var(--ok)]">RECOMMENDED</span>
                        )}
                      </p>
                      {(optSub(o) || o.detail) && <p className="text-xs text-faint mt-0.5">{optSub(o) || o.detail}</p>}
                    </div>
                    <span className="font-num text-[11px] text-faint shrink-0">{[o.cost, o.time].filter(Boolean).join(" / ")}</span>
                  </div>
                ))}
              </div>
            )}
            {isManager && (
              <div className="flex items-center gap-2 mt-4 flex-wrap">
                {opts.length > 0 || c.kind === "risk" ? (
                  <button onClick={() => decide(c.id, "accept")} className="px-4 py-1.5 rounded-lg bg-[var(--accent)] text-white text-xs font-medium">
                    {c.kind === "risk" ? "Acknowledge" : "Accept"}
                  </button>
                ) : (
                  <button onClick={() => decide(c.id, "approve")} className="px-4 py-1.5 rounded-lg bg-[var(--accent)] text-white text-xs font-medium">Approve</button>
                )}
                {c.kind !== "risk" && opts.length === 0 && (
                  <button onClick={() => decide(c.id, "revise")} className="px-3 py-1.5 rounded-lg hairline text-xs text-dim">Revise</button>
                )}
                <button onClick={() => decide(c.id, "dismiss")} className="px-3 py-1.5 rounded-lg hairline text-xs text-dim">Dismiss</button>
                <Link href={`/app/projects/${c.project_id}/cards`} className="ml-auto text-xs text-faint hover:text-[var(--text)] flex items-center gap-1">
                  Open in Cards <ArrowRight size={12} />
                </Link>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

export function WorkingNow({ items }: { items: WorkingItem[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-faint px-1">No agents running right now. Dispatch an outcome above to put the crew to work.</p>;
  }
  return (
    <ul className="divide-y divide-[var(--border)]">
      {items.map((w) => (
        <li key={w.id} className="flex items-center gap-3 py-2.5 text-sm">
          <span className={`w-2 h-2 rounded-full shrink-0 ${w.status === "running" ? "bg-[var(--ok)] animate-pulse" : "bg-[var(--warn)]"}`} />
          <span className="min-w-0">
            <Link href={`/app/projects/${w.project_id}`} className="hover:underline"><b className="font-medium">{w.agent_name}</b></Link>
            <span className="text-dim"> {w.status === "running" ? "is working" : "is queued"} · {w.project_name}</span>
          </span>
          <span className="ml-auto text-[11px] text-faint font-num shrink-0" suppressHydrationWarning>
            {new Date(w.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function DoneToday({ items }: { items: DoneItem[] }) {
  if (items.length === 0) return <p className="text-sm text-faint px-1">Nothing finished yet today.</p>;
  return (
    <ul className="space-y-2">
      {items.map((d) => (
        <li key={d.id} className="text-sm text-dim flex gap-2">
          <span className="text-[var(--ok)] shrink-0">✓</span>
          <span className="min-w-0">{d.text}</span>
        </li>
      ))}
    </ul>
  );
}
