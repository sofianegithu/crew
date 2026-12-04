"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Pencil, X } from "lucide-react";

interface OpenCard { id: string; kind: string; title: string; body: string; severity: string | null; recommendation: string | null }

/** Cards waiting for a decision, shown right above the composer so people can approve without leaving the chat. */
export function DecisionTray({ projectId, canDecide, refreshKey }: { projectId: string; canDecide: boolean; refreshKey: number }) {
  const [cards, setCards] = useState<OpenCard[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const load = useCallback(async () => {
    const res = await fetch(`/api/projects/${projectId}/open-cards`).catch(() => null);
    if (res?.ok) setCards((await res.json()).cards ?? []);
  }, [projectId]);
  useEffect(() => { void load(); }, [load, refreshKey]);
  useEffect(() => {
    const t = setInterval(load, 8000);
    return () => clearInterval(t);
  }, [load]);

  async function decide(id: string, action: "approve" | "revise" | "dismiss") {
    setBusy(id);
    setCards((c) => c.filter((x) => x.id !== id));
    const res = await fetch(`/api/cards/${id}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action }) });
    setBusy(null);
    if (!res.ok) void load();
  }

  if (cards.length === 0) return null;
  return (
    <section className="px-3 pt-3 space-y-2" aria-label="Needs your decision">
      <p className="text-[11px] uppercase tracking-wide text-faint">Needs your decision · {cards.length}</p>
      {cards.slice(0, 3).map((c) => (
        <div key={c.id} className="panel-raised hairline rounded-xl p-3" style={{ borderColor: "var(--accent)" }}>
          <p className="text-sm font-medium">{c.title}</p>
          {c.body && <p className="text-xs text-dim mt-1 line-clamp-2">{c.body}</p>}
          {c.recommendation && <p className="text-xs mt-1"><span className="text-faint">Suggested: </span>{c.recommendation}</p>}
          {canDecide ? (
            <div className="flex gap-2 mt-2.5 flex-wrap">
              <button type="button" disabled={busy === c.id} onClick={() => decide(c.id, "approve")}
                className="text-xs px-3 py-1.5 rounded-lg bg-[var(--accent)] text-white inline-flex items-center gap-1 active:scale-95 transition">
                <Check size={12} aria-hidden /> Approve
              </button>
              <button type="button" disabled={busy === c.id} onClick={() => decide(c.id, "revise")}
                className="text-xs px-3 py-1.5 rounded-lg hairline inline-flex items-center gap-1 hover:bg-[var(--panel-raised)]">
                <Pencil size={12} aria-hidden /> Revise
              </button>
              <button type="button" disabled={busy === c.id} onClick={() => decide(c.id, "dismiss")}
                className="text-xs px-3 py-1.5 rounded-lg hairline inline-flex items-center gap-1 text-dim hover:bg-[var(--panel-raised)]">
                <X size={12} aria-hidden /> Dismiss
              </button>
            </div>
          ) : (
            <p className="text-[11px] text-faint mt-2">A manager decides this one.</p>
          )}
        </div>
      ))}
    </section>
  );
}
