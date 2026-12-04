"use client";

import { DecisionTray } from "./decision-tray";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { DEPARTMENT_META } from "@/lib/agents/starter-library";
import { usePresence } from "./use-presence";
import { AgentAvatar, WorkingDots } from "./agent-avatar";
import { SendHorizonal, AtSign, Check, ListChecks, BarChart3, LineChart, HelpCircle } from "lucide-react";
import { safeBlocks, type Block } from "@/lib/blocks";

export interface RoomEvent {
  id: number;
  kind: string;
  author_member: string | null;
  author_agent: string | null;
  department: string | null;
  body: string;
  citations: string[];
  model_id: string | null;
  credits: number | null;
  blocks: unknown;
  created_at: string;
}

export interface RoomAgent {
  id: string;
  name: string;
  department: string;
}

interface Props {
  projectId: string;
  initialEvents: RoomEvent[];
  agents: RoomAgent[];
  memberNames: Record<string, string>;
  canPost: boolean;
  canDecide?: boolean;
}

export function TeamRoom({ projectId, initialEvents, agents, memberNames, canPost, canDecide = false }: Props) {
  const [events, setEvents] = useState<RoomEvent[]>(initialEvents);
  const [draft, setDraft] = useState("");
  const [addressTo, setAddressTo] = useState(""); // "" = whole room, otherwise an agent id
  const [sending, setSending] = useState(false);
  const [announce, setAnnounce] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const { running: polled } = usePresence(projectId, 2500);
  // Agents we just sent work to: shown as working immediately, cleared when they reply or after 2 minutes.
  const [pending, setPending] = useState<Record<string, number>>({});
  const running = useMemo(() => [...new Set([...polled, ...Object.keys(pending)])], [polled, pending]);
  const thinkingAgents = agents.filter((a) => running.includes(a.id));
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("room:pending", { detail: Object.keys(pending) }));
  }, [pending]);
  useEffect(() => {
    if (!Object.keys(pending).length) return;
    const t = setInterval(() => setPending((p) => Object.fromEntries(Object.entries(p).filter(([, at]) => Date.now() - at < 120000))), 5000);
    return () => clearInterval(t);
  }, [pending]);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!thinkingAgents.length) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [thinkingAgents.length]);

  const agentById = useMemo(() => new Map(agents.map((a) => [a.id, a])), [agents]);

  useEffect(() => {
    const supabase = getBrowserSupabase();
    const channel = supabase
      .channel(`room-${projectId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "events", filter: `project_id=eq.${projectId}` },
        (payload) => {
          const row = payload.new as RoomEvent;
          setEvents((prev) => (prev.some((e) => e.id === row.id) ? prev : [...prev, row]));
          if (row.author_agent) setPending((p) => { if (!(row.author_agent! in p)) return p; const n = { ...p }; delete n[row.author_agent!]; return n; });
          if (row.kind === "agent_output") {
            const a = agentById.get(row.author_agent ?? "");
            setAnnounce(`${a?.name ?? "An agent"} posted an update`);
          }
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [projectId, agentById]);

  // Polling fallback: if the realtime socket is blocked, the room still updates.
  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`/api/projects/${projectId}/messages`);
        if (!res.ok) return;
        const j = (await res.json()) as { events?: RoomEvent[] };
        if (j.events) {
          setEvents((prev) => {
            const seen = new Set(prev.map((e) => e.id));
            const fresh = j.events!.filter((e) => !seen.has(e.id));
            const replied = fresh.map((e) => e.author_agent).filter(Boolean) as string[];
            if (replied.length) setPending((p) => Object.fromEntries(Object.entries(p).filter(([id]) => !replied.includes(id))));
            return fresh.length ? [...prev, ...fresh] : prev;
          });
        }
      } catch {
        // ignore transient failures
      }
    }, 6000);
    return () => clearInterval(timer);
  }, [projectId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [events.length, thinkingAgents.length]);

  const send = useCallback(async (override?: string) => {
    const text = (override ?? draft).trim();
    if (!text || sending) return;
    setSending(true);
    if (override === undefined) setDraft("");
    // Who will pick this up: the addressed agent, or @mentioned departments/names.
    const lower = text.toLowerCase();
    const targets = addressTo
      ? [addressTo]
      : agents.filter((a) => lower.includes(`@${a.department}`) || lower.includes(`@${a.name.toLowerCase().split(" ")[0]}`)).map((a) => a.id);
    if (targets.length) setPending((p) => ({ ...p, ...Object.fromEntries(targets.map((id) => [id, Date.now()])) }));
    const res = await fetch(`/api/projects/${projectId}/messages`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ body: text, ...(addressTo ? { agentId: addressTo } : {}) }),
    });
    if (!res.ok) {
      setPending((p) => Object.fromEntries(Object.entries(p).filter(([id]) => !targets.includes(id))));
      if (override === undefined) setDraft(text);
    }
    setSending(false);
  }, [draft, sending, projectId, addressTo, agents]);

  const started = events.some((e) => e.kind === "message" || e.kind === "agent_output");
  const composer = canPost ? (
        <form
          className={started ? "border-t border-[var(--border)] p-3" : "w-full max-w-2xl mx-auto rounded-2xl panel p-4 shadow-sm"}
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs text-faint">To</span>
            <select
              value={addressTo}
              onChange={(e) => setAddressTo(e.target.value)}
              aria-label="Address a specific agent"
              className="bg-[var(--panel-raised)] hairline rounded-lg text-xs px-2 py-1.5 outline-none max-w-56"
            >
              <option value="">The room (agents join when @mentioned)</option>
              {agents.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end gap-2">
            <div className="flex-1 relative">
              <AtSign size={15} className="absolute left-3 top-3 text-faint pointer-events-none" />
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                rows={started ? 1 : 3}
                placeholder={
                  addressTo
                    ? `Message ${agentById.get(addressTo)?.name ?? "this agent"} directly.`
                    : "Message the room, or pick an agent above to talk to them directly."
                }
                aria-label="Message the team room"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[var(--panel-raised)] hairline text-base md:text-sm resize-none min-h-10 max-h-40"
              />
            </div>
            <button type="submit" disabled={sending || !draft.trim()} aria-label="Send"
              className="p-2.5 rounded-xl bg-[var(--accent)] text-white disabled:opacity-40 transition active:scale-95">
              {sending ? <span className="block size-4 rounded-full border-2 border-white/40 border-t-white animate-spin" /> : <SendHorizonal size={16} />}
            </button>
          </div>
        </form>
  ) : null;

  return (
    <div className="flex flex-col h-full min-h-0">
      <div aria-live="polite" className="sr-only">{announce}</div>
      <div ref={listRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4" role="log" aria-label="Team room">
        {!started && canPost && (
          <div className="min-h-[55vh] flex flex-col items-center justify-center gap-5 py-6">
            <div className="text-center max-w-md">
              <h3 className="font-title text-3xl mb-2">What should the crew start on?</h3>
              <p className="text-dim text-sm">Tell them what you need in plain words. The right agent picks it up, and anything that needs your yes shows up here to approve.</p>
            </div>
            {composer}
            <div className="flex flex-wrap justify-center gap-2 max-w-2xl">
              {[
                "@creative Give me 3 concept directions for this event",
                "@budget Build a first budget breakdown with the main vendor lines",
                "@runofshow Draft a first run-of-show timeline",
                "@clientcomms Draft a kickoff note to the client",
              ].map((t) => (
                <button key={t} type="button" onClick={() => setDraft(t)}
                  className="text-xs px-3 py-2 rounded-full hairline text-dim hover:text-[var(--text)] hover:bg-[var(--panel-raised)] transition text-left">
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}
        {events.map((e) => (
          <RoomEventRow key={e.id} event={e} agent={e.author_agent ? agentById.get(e.author_agent) : undefined}
            authorName={e.author_member ? memberNames[e.author_member] ?? "You" : undefined}
            onAnswer={canPost ? (text) => send(text) : undefined} />
        ))}
        {thinkingAgents.map((a) => {
          const since = pending[a.id];
          const secs = since ? Math.max(0, Math.floor((now - since) / 1000)) : null;
          return (
            <article key={`thinking-${a.id}`} className="flex gap-3 items-end" aria-label={`${a.name} is working`}>
              <AgentAvatar name={a.name} department={a.department} working size={44} />
              <div className="panel rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-3" style={{ background: "var(--accent-soft)", borderColor: "var(--accent)" }}>
                <WorkingDots />
                <span className="text-sm text-dim">{a.name} is working{secs !== null && secs >= 3 ? ` · ${secs}s` : "…"}</span>
              </div>
            </article>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {canPost && started && (
        <>
          <DecisionTray projectId={projectId} canDecide={canDecide} refreshKey={events.length} />
          {composer}
        </>
      )}
    </div>
  );
}

function RoomEventRow({
  event,
  agent,
  authorName,
  onAnswer,
}: {
  event: RoomEvent;
  agent?: RoomAgent;
  authorName?: string;
  onAnswer?: (text: string) => void;
}) {
  const meta = DEPARTMENT_META[event.department ?? ""] ?? DEPARTMENT_META.custom;
  const time = new Date(event.created_at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const blocks = safeBlocks(event.blocks);

  if (event.kind === "system" || event.kind === "handoff") {
    return (
      <p className="text-center text-xs text-faint py-1">
        {event.kind === "handoff" ? "⇢ " : ""}{event.body} · <span suppressHydrationWarning>{time}</span>
      </p>
    );
  }

  const isAgent = !!event.author_agent;
  const showDept = isAgent && meta.label.toLowerCase() !== (agent?.name ?? "").toLowerCase();
  return (
    <article className="flex gap-3" style={{ ["--dept-color" as string]: meta.hue }}>
      {isAgent ? (
        <AgentAvatar name={agent?.name ?? "Agent"} department={event.department ?? "custom"} size={44} />
      ) : (
        <span className="w-10 h-10 mt-0.5 rounded-full shrink-0 flex items-center justify-center text-[11px] font-medium bg-[var(--panel-raised)] text-dim" aria-hidden>
          {(authorName ?? "?").slice(0, 2).toUpperCase()}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <header className="flex items-baseline gap-2 flex-wrap">
          <span className="text-sm font-medium">{isAgent ? agent?.name ?? "Agent" : authorName}</span>
          {showDept && (
            <span className="text-[10px] uppercase tracking-wide" style={{ color: meta.hue }}>{meta.label}</span>
          )}
          <span className="text-[10px] text-faint" suppressHydrationWarning>{time}</span>
          {event.credits != null && Number(event.credits) > 0 && (
            <span className="text-[10px] font-num text-faint hairline rounded px-1.5 py-0.5">
              {Number(event.credits).toFixed(2)} cr
            </span>
          )}
        </header>
        <p className={`text-sm mt-1.5 whitespace-pre-wrap break-words leading-relaxed ${isAgent ? "" : "inline-block rounded-2xl rounded-tl-md bg-[var(--accent-soft)] px-3.5 py-2"}`}>{event.body}</p>
        {blocks.map((b, i) => (
          <BlockCard key={i} block={b} onAnswer={onAnswer} />
        ))}
        {event.citations?.length > 0 && (
          <div className="flex gap-1.5 mt-2 flex-wrap">
            {event.citations.slice(0, 5).map((c) => (
              <span key={c} className="text-[10px] font-num hairline rounded px-1.5 py-0.5 text-faint">
                mem:{c.slice(0, 8)}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

function BlockCard({ block, onAnswer }: { block: Block; onAnswer?: (text: string) => void }) {
  const [picked, setPicked] = useState<string | null>(null);

  if (block.type === "question") {
    return (
      <div className="panel-raised hairline rounded-xl p-3 mt-2 max-w-md">
        <div className="flex items-start gap-2">
          <HelpCircle size={15} className="mt-0.5 shrink-0 text-[var(--accent)]" aria-hidden />
          <p className="text-sm">{block.text}</p>
        </div>
        <div className="flex gap-2 mt-2.5 flex-wrap">
          {block.options.map((opt) => (
            <button
              key={opt}
              type="button"
              disabled={!onAnswer || picked !== null}
              onClick={() => {
                setPicked(opt);
                onAnswer?.(opt);
              }}
              className={`text-xs px-3 py-1.5 rounded-lg hairline transition ${
                picked === opt
                  ? "bg-[var(--accent)] text-white border-transparent"
                  : "hover:bg-[var(--panel-raised)] disabled:opacity-50"
              }`}
            >
              {picked === opt && <Check size={11} className="inline -mt-0.5 mr-1" aria-hidden />}
              {opt}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (block.type === "checklist") {
    return (
      <div className="panel-raised hairline rounded-xl p-3 mt-2 max-w-md">
        <div className="flex items-center gap-2 mb-1.5">
          <ListChecks size={15} className="text-[var(--accent)]" aria-hidden />
          <p className="text-sm font-medium">{block.title}</p>
        </div>
        <ul className="space-y-1">
          {block.items.map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-sm">
              <span
                className={`mt-0.5 w-4 h-4 rounded shrink-0 hairline flex items-center justify-center ${
                  item.checked ? "bg-[var(--accent)] text-white border-transparent" : ""
                }`}
                aria-hidden
              >
                {item.checked && <Check size={11} />}
              </span>
              <span className={item.checked ? "text-dim line-through" : ""}>{item.text}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  // chart
  const W = 460;
  const H = 170;
  const PAD_L = 8;
  const PAD_B = 34;
  const PAD_T = 30;
  const max = Math.max(...block.points.map((pt) => pt.value), 1);
  const innerW = W - PAD_L - 8;
  const innerH = H - PAD_T - PAD_B;
  const fmt = (v: number) =>
    `${block.unit ?? ""}${Math.abs(v) >= 1000 ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : v}`;
  const bars = block.kind === "bar";
  const step = innerW / block.points.length;
  const linePts = block.points
    .map((pt, i) => `${PAD_L + step * i + step / 2},${PAD_T + innerH - (pt.value / max) * innerH}`)
    .join(" ");
  return (
    <div className="panel-raised hairline rounded-xl p-3 mt-2 max-w-lg">
      <div className="flex items-center gap-2 mb-1">
        {bars ? <BarChart3 size={15} className="text-[var(--accent)]" aria-hidden /> : <LineChart size={15} className="text-[var(--accent)]" aria-hidden />}
        <p className="text-sm font-medium">{block.title}</p>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={`${block.title}: ${block.points.map((pt) => `${pt.label} ${fmt(pt.value)}`).join(", ")}`}>
        {block.points.map((pt, i) => {
          const cx = PAD_L + step * i + step / 2;
          const h = (pt.value / max) * innerH;
          return (
            <g key={i}>
              {bars ? (
                <rect
                  x={cx - Math.min(step * 0.32, 22)}
                  y={PAD_T + innerH - h}
                  width={Math.min(step * 0.64, 44)}
                  height={Math.max(h, 2)}
                  rx={3}
                  fill="var(--accent)"
                  opacity={0.85}
                />
              ) : (
                <circle cx={cx} cy={PAD_T + innerH - h} r={3.5} fill="var(--accent)" />
              )}
              <text x={cx} y={H - 18} textAnchor="middle" className="fill-[var(--dim)]" fontSize={10}>
                {pt.label.length > 12 ? `${pt.label.slice(0, 11)}…` : pt.label}
              </text>
              <text x={cx} y={PAD_T + innerH - h - 5} textAnchor="middle" className="fill-[var(--dim)]" fontSize={10}>
                {fmt(pt.value)}
              </text>
            </g>
          );
        })}
        {!bars && <polyline points={linePts} fill="none" stroke="var(--accent)" strokeWidth={2} />}
      </svg>
    </div>
  );
}
