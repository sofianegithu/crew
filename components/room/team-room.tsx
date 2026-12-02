"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { DEPARTMENT_META } from "@/lib/agents/starter-library";
import { usePresence } from "./use-presence";
import { SendHorizonal, AtSign } from "lucide-react";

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

  const send = useCallback(async () => {
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    setDraft("");
    const res = await fetch(`/api/projects/${projectId}/messages`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ body: text }),
    });
    if (!res.ok) setDraft(text);
    setSending(false);
  }, [draft, sending, projectId]);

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
            authorName={e.author_member ? memberNames[e.author_member] ?? "You" : undefined} />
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
                placeholder="Message the room. @creative @budget @runofshow @clientcomms to wake an agent."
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
}: {
  event: RoomEvent;
  agent?: RoomAgent;
  authorName?: string;
}) {
  const meta = DEPARTMENT_META[event.department ?? ""] ?? DEPARTMENT_META.custom;
  const time = new Date(event.created_at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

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
