"use client";

import { useEffect, useState } from "react";
import { DEPARTMENT_META } from "@/lib/agents/starter-library";

export interface BoardCard {
  id: string;
  kind: string;
  department: string | null;
  severity: string | null;
  title: string;
  body: string | null;
  options: unknown;
  recommendation: string | null;
  status: string;
  created_at: string;
}

interface CardOption {
  id: string;
  title: string;
  pros?: string;
  cons?: string;
  cost?: string;
  time?: string;
}

function isOpt(v: unknown): v is CardOption {
  return !!v && typeof v === "object" && typeof (v as CardOption).id === "string";
}

const KIND_LABEL: Record<string, string> = {
  decision: "Decision",
  risk: "Risk",
  idea: "Idea",
  budget_impact: "Budget impact",
  status: "Status",
};

export function CardsBoard({ projectId, cards: initial, isManager }: { projectId: string; cards: BoardCard[]; isManager: boolean }) {
  const [cards, setCards] = useState(initial);
  const [sel, setSel] = useState(0);
  const [undo, setUndo] = useState<{ id: string; deadline: number } | null>(null);
  const [tick, setTick] = useState(0); // re-render for undo countdown

  async function decide(id: string, action: string) {
    const prev = cards;
    const statusMap: Record<string, string> = { approve: "approved", revise: "revised", dismiss: "dismissed", accept: "accepted" };
    setCards(cards.map((c) => (c.id === id ? { ...c, status: statusMap[action] ?? c.status } : c)));
    setUndo({ id, deadline: Date.now() + 10_000 });
    setTimeout(() => setTick((t) => t + 1), 10_500);
    setTick((t) => t + 1);
    const res = await fetch(`/api/cards/${id}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (!res.ok) {
      setCards(prev);
      setUndo(null);
    }
  }

  async function undoIt(id: string) {
    await fetch(`/api/cards/${id}`, { method: "DELETE" });
    setCards(cards.map((c) => (c.id === id ? { ...c, status: "open" } : c)));
    setUndo(null);
  }

  const open = cards.filter((c) => c.status === "open");
  const decided = cards.filter((c) => c.status !== "open");
  const selIdx = Math.min(sel, Math.max(0, open.length - 1));

  // Keyboard triage for managers: up/down (or j/k) select, A approve, R revise, D dismiss.
  useEffect(() => {
    if (!isManager) return;
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      const k = e.key.toLowerCase();
      if (k === "arrowdown" || k === "j") {
        setSel((s) => Math.min(open.length - 1, s + 1));
        e.preventDefault();
      } else if (k === "arrowup" || k === "k") {
        setSel((s) => Math.max(0, s - 1));
        e.preventDefault();
      } else if (k === "a" || k === "r" || k === "d") {
        const c = open[selIdx];
        if (!c) return;
        const hasOpts = Array.isArray(c.options) && c.options.length > 0;
        if (k === "a") decide(c.id, c.kind === "risk" || hasOpts ? "accept" : "approve");
        else if (k === "r" && c.kind !== "risk" && !hasOpts) decide(c.id, "revise");
        else if (k === "d") decide(c.id, "dismiss");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isManager, open, selIdx]);
  const sevBorder = (s: string | null) =>
    s === "red" ? "border-l-[var(--danger)]" : s === "amber" ? "border-l-[var(--warn)]" : "border-l-[var(--hairline-strong)]";

  return (
    <div className="space-y-10">
      <div>
        <h2 className="text-xs uppercase tracking-widest text-faint mb-3">Open ({open.length})</h2>
        {isManager && open.length > 0 && (
          <p className="text-[11px] text-faint mb-3 font-num">↑↓ select · A approve · R revise · D dismiss</p>
        )}
        {open.length === 0 ? (
          <div className="panel p-6 text-sm text-dim">No open cards. The Boss flags decisions and risks here.</div>
        ) : (
          <div className="space-y-3">
            {open.map((c, i) => {
              const meta = DEPARTMENT_META[c.department ?? "boss"] ?? DEPARTMENT_META.boss;
              const opts = Array.isArray(c.options) ? c.options.filter(isOpt) : [];
              const isSel = isManager && i === selIdx;
              return (
                <article key={c.id} className={`panel p-5 border-l-4 ${sevBorder(c.severity)} ${isSel ? "ring-1 ring-[var(--accent)]" : ""}`}>
                  <div className="flex items-center gap-2 text-[11px] text-faint mb-2">
                    <span className="px-2 py-0.5 rounded-full hairline">{KIND_LABEL[c.kind] ?? c.kind}</span>
                    <span className="dept-chip" style={{ ["--dept-color" as string]: meta.hue }}>{meta.label}</span>
                    {c.severity && <span className="uppercase tracking-wide">{c.severity}</span>}
                  </div>
                  <h3 className="font-medium text-[15px]">{c.title}</h3>
                  {c.body && <p className="text-sm text-dim mt-1.5 whitespace-pre-wrap">{c.body}</p>}
                  {opts.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {opts.map((o) => (
                        <div key={o.id} className={`p-3 rounded-xl hairline ${c.recommendation === o.id ? "bg-[var(--panel-raised)]" : ""}`}>
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">
                              {o.title}
                              {c.recommendation === o.id && <span className="ml-2 text-[10px] text-[var(--ok)] uppercase tracking-wide">recommended</span>}
                            </span>
                            {(o.cost || o.time) && (
                              <span className="font-num text-xs text-faint">{[o.cost, o.time].filter(Boolean).join(" / ")}</span>
                            )}
                          </div>
                          {(o.pros || o.cons) && (
                            <p className="text-xs text-dim mt-1">{o.pros && <>+ {o.pros} </>}{o.cons && <>- {o.cons}</>}</p>
                          )}
                          {isManager && (
                            <div className="mt-2">
                              <button onClick={() => decide(c.id, "accept")}
                                className="px-3 py-1 rounded-lg bg-[var(--accent)] text-white text-xs font-medium">
                                Accept
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {isManager && opts.length === 0 && (
                    <div className="mt-3 flex gap-2">
                      {c.kind === "risk" ? (
                        <>
                          <button onClick={() => decide(c.id, "accept")} className="px-3 py-1 rounded-lg bg-[var(--accent)] text-white text-xs font-medium">Acknowledge</button>
                          <button onClick={() => decide(c.id, "dismiss")} className="px-3 py-1 rounded-lg hairline text-xs">Dismiss</button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => decide(c.id, "approve")} className="px-3 py-1 rounded-lg bg-[var(--accent)] text-white text-xs font-medium">Approve</button>
                          <button onClick={() => decide(c.id, "revise")} className="px-3 py-1 rounded-lg hairline text-xs">Revise</button>
                          <button onClick={() => decide(c.id, "dismiss")} className="px-3 py-1 rounded-lg hairline text-xs">Dismiss</button>
                        </>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
      {decided.length > 0 && (
        <div>
          <h2 className="text-xs uppercase tracking-widest text-faint mb-3">Decided</h2>
          <div className="space-y-2">
            {decided.slice(0, 10).map((c) => (
              <div key={c.id} className="panel p-4 opacity-60 flex items-center justify-between">
                <span className="text-sm">{c.title}</span>
                <span className="text-[11px] uppercase tracking-wide text-faint">{c.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {undo && undo.deadline > Date.now() && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[var(--panel-raised)] hairline text-sm flex items-center gap-3 shadow-xl" role="status">
          Card decided.
          <button onClick={() => undoIt(undo.id)} className="text-[var(--accent)] font-medium">
            Undo ({Math.max(1, Math.ceil((undo.deadline - Date.now()) / 1000))}s)
          </button>
        </div>
      )}
    </div>
  );
}
