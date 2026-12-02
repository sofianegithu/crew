"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { DEPARTMENT_META } from "@/lib/agents/starter-library";
import { usePresence } from "./use-presence";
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
}

export function TeamRoom({ projectId, initialEvents, agents, memberNames, canPost }: Props) {
  const [events, setEvents] = useState<RoomEvent[]>(initialEvents);
  const [draft, setDraft] = useState("");
  const [addressTo, setAddressTo] = useState(""); // "" = whole room, otherwise an agent id
  const [sending, setSending] = useState(false);
  const [announce, setAnnounce] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const { running } = usePresence(projectId);
  const thinkingAgents = agents.filter((a) => running.includes(a.id));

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
    const res = await fetch(`/api/projects/${projectId}/messages`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ body: text, ...(addressTo ? { agentId: addressTo } : {}) }),
    });
    if (!res.ok && override === undefined) setDraft(text);
    setSending(false);
  }, [draft, sending, projectId, addressTo]);

  return (
    <div className="flex flex-col h-full min-h-0">
      <div aria-live="polite" className="sr-only">{announce}</div>
      <div ref={listRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4" role="log" aria-label="Team room">
        {events.length === 0 && (
          <div className="panel p-6 text-center max-w-md mx-auto mt-10">
            <h3 className="font-title text-xl mb-2">Start the room</h3>
            <p className="text-dim text-sm">
              Message an agent to begin: try <span className="font-num">@creative give me 3 concepts for this event</span> or
              ask <span className="font-num">@budget</span> for a first budget breakdown.
            </p>
          </div>
        )}
        {events.map((e) => (
          <RoomEventRow key={e.id} event={e} agent={e.author_agent ? agentById.get(e.author_agent) : undefined}
            authorName={e.author_member ? memberNames[e.author_member] ?? "You" : undefined}
            onAnswer={canPost ? (text) => send(text) : undefined} />
        ))}
        {thinkingAgents.map((a) => {
          const meta = DEPARTMENT_META[a.department] ?? DEPARTMENT_META.custom;
          const showDept = meta.label.toLowerCase() !== a.name.toLowerCase();
          return (
            <article key={`thinking-${a.id}`} className="flex gap-3" style={{ ["--dept-color" as string]: meta.hue }}
              aria-label={`${a.name} is thinking`}>
              <span
                className="w-8 h-8 rounded-full ring-thinking shrink-0 flex items-center justify-center text-[11px] font-medium bg-[var(--panel-raised)]"
                style={{ color: meta.hue }}
                aria-hidden
              >
                {a.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
              </span>
              <div className="min-w-0 flex-1">
                <header className="flex items-baseline gap-2">
                  <span className="text-sm font-medium">{a.name}</span>
                  {showDept && (
                    <span className="text-[10px] uppercase tracking-wide" style={{ color: meta.hue }}>{meta.label}</span>
                  )}
                </header>
                <div className="mt-2.5 flex items-center gap-1.5" aria-hidden>
                  <span className="typing-dot" />
                  <span className="typing-dot" style={{ animationDelay: "150ms" }} />
                  <span className="typing-dot" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </article>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {canPost && (
        <form
          className="border-t border-[var(--border)] p-3"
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
                rows={1}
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
              className="p-2.5 rounded-xl bg-[var(--accent)] text-white disabled:opacity-40 transition">
              <SendHorizonal size={16} />
            </button>
          </div>
        </form>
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
      <span
        className="w-8 h-8 rounded-full ring-idle shrink-0 flex items-center justify-center text-[11px] font-medium bg-[var(--panel-raised)]"
        style={{ color: meta.hue }}
        aria-hidden
      >
        {isAgent
          ? (agent?.name ?? "?").split(" ").map((w) => w[0]).slice(0, 2).join("")
          : (authorName ?? "?").slice(0, 2).toUpperCase()}
      </span>
      <div className="min-w-0 flex-1">
        <header className="flex items-baseline gap-2 flex-wrap">
          <span className="text-sm font-medium">{isAgent ? agent?.name ?? "Agent" : authorName}</span>
          {showDept && (
            <span className="text-[10px] uppercase tracking-wide" style={{ color: meta.hue }}>{meta.label}</span>
          )}
          <span className="text-[10px] text-faint" suppressHydrationWarning>{time}</span>
          {event.model_id && (
            <span className="text-[10px] font-num text-faint hairline rounded px-1.5 py-0.5">
              {event.model_id.split(":").pop()?.split("/").pop()} · {Number(event.credits ?? 0).toFixed(2)} cr
            </span>
          )}
        </header>
        <p className="text-sm mt-1 whitespace-pre-wrap break-words">{event.body}</p>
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
