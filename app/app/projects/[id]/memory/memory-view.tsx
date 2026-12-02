"use client";

import { useState } from "react";
import { ChevronDown, Pencil } from "lucide-react";

export interface MemoryRow {
  id: string;
  type: string;
  title: string;
  content: unknown;
  version: number;
  updated_at: string;
}

const TYPE_LABEL: Record<string, string> = {
  brief: "Brief",
  budget_line: "Budget",
  vendor: "Vendor",
  timeline: "Timeline",
  feedback: "Feedback",
  note: "Note",
};

function renderContent(content: unknown): string {
  if (typeof content === "string") return content;
  if (content && typeof content === "object" && "text" in (content as Record<string, unknown>)) {
    return String((content as Record<string, unknown>).text);
  }
  return JSON.stringify(content, null, 2);
}

/** Minimal line diff for version history. */
function diffLines(a: string, b: string) {
  const A = a.split("\n");
  const B = b.split("\n");
  const rows: { type: "same" | "add" | "del"; text: string }[] = [];
  const max = Math.max(A.length, B.length);
  for (let i = 0; i < max; i++) {
    if (A[i] === B[i]) rows.push({ type: "same", text: A[i] ?? "" });
    else {
      if (A[i] !== undefined) rows.push({ type: "del", text: A[i] });
      if (B[i] !== undefined) rows.push({ type: "add", text: B[i] });
    }
  }
  return rows;
}

export function MemoryView({ projectId, rows, isManager }: { projectId: string; rows: MemoryRow[]; isManager: boolean }) {
  const [items, setItems] = useState(rows);
  const [editing, setEditing] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftJson, setDraftJson] = useState("");
  const [historyFor, setHistoryFor] = useState<string | null>(null);
  const [history, setHistory] = useState<{ id: string; version: number; title: string; content: unknown; changed_at: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadHistory(itemId: string) {
    if (historyFor === itemId) {
      setHistoryFor(null);
      return;
    }
    setHistoryFor(itemId);
    const res = await fetch(`/api/projects/${projectId}/memory?itemId=${itemId}`);
    const j = await res.json().catch(() => ({}));
    setHistory(j.versions ?? []);
  }

  async function save(itemId: string) {
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/projects/${projectId}/memory`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ itemId, title: draftTitle, contentJson: draftJson }),
    });
    const j = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(j.error ?? "Save failed");
      return;
    }
    setItems(
      items.map((m) =>
        m.id === itemId ? { ...m, title: draftTitle, content: JSON.parse(draftJson), version: j.version, updated_at: new Date().toISOString() } : m
      )
    );
    setEditing(null);
  }

  return (
    <div className="space-y-4">
      {items.length === 0 && <div className="panel p-6 text-sm text-dim">No memory yet. A project brief is created when a project is set up.</div>}
      {items.map((m) => (
        <article key={m.id} className="panel p-5">
          <header className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full hairline text-[11px] text-faint">{TYPE_LABEL[m.type] ?? m.type}</span>
              <h2 className="font-medium text-sm">{m.title}</h2>
              <span className="text-[10px] text-faint font-num">v{m.version}</span>
            </div>
            <div className="flex items-center gap-1">
              {isManager && (
                <button
                  aria-label={`Edit ${m.title}`}
                  onClick={() => {
                    setEditing(editing === m.id ? null : m.id);
                    setDraftTitle(m.title);
                    setDraftJson(JSON.stringify(m.content, null, 2));
                  }}
                  className="p-1.5 rounded-lg hairline text-faint hover:text-[var(--fg)]"
                >
                  <Pencil size={13} />
                </button>
              )}
              <button
                aria-label={`History for ${m.title}`}
                onClick={() => loadHistory(m.id)}
                className="p-1.5 rounded-lg hairline text-faint hover:text-[var(--fg)]"
              >
                <ChevronDown size={13} className={historyFor === m.id ? "rotate-180 transition" : "transition"} />
              </button>
            </div>
          </header>
          {editing === m.id ? (
            <div>
              <input value={draftTitle} onChange={(e) => setDraftTitle(e.target.value)} aria-label="Title"
                className="w-full px-3 py-2 rounded-lg bg-[var(--panel-raised)] hairline text-sm mb-2" />
              <textarea value={draftJson} onChange={(e) => setDraftJson(e.target.value)} rows={8} aria-label="Content (JSON)"
                className="w-full px-3 py-2 rounded-lg bg-[var(--panel-raised)] hairline text-xs font-num resize-y" />
              {error && <p role="alert" className="text-xs text-[var(--danger)] mt-1">{error}</p>}
              <div className="mt-2 flex gap-2">
                <button onClick={() => save(m.id)} disabled={busy}
                  className="px-3 py-1.5 rounded-lg bg-[var(--accent)] text-white text-xs font-medium disabled:opacity-50">
                  {busy ? "Saving..." : "Save new version"}
                </button>
                <button onClick={() => setEditing(null)} className="px-3 py-1.5 rounded-lg hairline text-xs">Cancel</button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-dim whitespace-pre-wrap">{renderContent(m.content)}</p>
          )}
          <p className="text-[10px] text-faint mt-2" suppressHydrationWarning>
            {new Date(m.updated_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
          </p>
          {historyFor === m.id && (
            <div className="mt-3 pt-3 border-t border-[var(--hairline)] space-y-3">
              {history.length === 0 && <p className="text-xs text-faint">No earlier versions.</p>}
              {history.map((v) => (
                <div key={v.id}>
                  <p className="text-[11px] text-faint mb-1" suppressHydrationWarning>
                    v{v.version} - {new Date(v.changed_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                  <pre className="text-xs font-num rounded-lg bg-[var(--panel-raised)] p-2 overflow-x-auto">
                    {diffLines(renderContent(v.content), renderContent(m.content)).map((d, i) => (
                      <span key={i} className={d.type === "add" ? "text-[var(--ok)]" : d.type === "del" ? "text-[var(--danger)] line-through" : "text-dim"}>
                        {d.type === "add" ? "+ " : d.type === "del" ? "- " : "  "}{d.text}{"\n"}
                      </span>
                    ))}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </article>
      ))}
    </div>
  );
}
