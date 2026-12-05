"use client";

import { DEPARTMENT_META } from "@/lib/agents/starter-library";
import { useEffect, useState } from "react";
import { usePresence } from "./use-presence";
import { AgentAvatar } from "./agent-avatar";
import type { RoomAgent } from "./team-room";

/** Crew avatars with live status rings: thinking (running) / queued / idle. */
export function CrewStrip({ projectId, agents }: { projectId: string; agents: RoomAgent[] }) {
  const { running: polled, queued } = usePresence(projectId, 2500);
  // Optimistic: the room announces a task the moment it is sent, before the next presence poll.
  const [pending, setPending] = useState<string[]>([]);
  useEffect(() => {
    const on = (e: Event) => setPending((e as CustomEvent<string[]>).detail ?? []);
    window.addEventListener("room:pending", on);
    return () => window.removeEventListener("room:pending", on);
  }, []);
  const running = [...new Set([...polled, ...pending])];
  return (
    <div
      className="flex items-center gap-4 px-5 py-3 border-b border-[var(--border)] overflow-x-auto"
      aria-label="Crew"
    >
      {agents.map((a) => {
        const meta = DEPARTMENT_META[a.department] ?? DEPARTMENT_META.custom;
        const isRunning = running.includes(a.id);
        const isQueued = !isRunning && queued.includes(a.id);
        const stateLabel = isRunning ? "working" : isQueued ? "queued" : "idle";
        return (
          <div
            key={a.id}
            className="flex items-center gap-2 shrink-0"
            style={{ ["--dept-color" as string]: meta.hue }}
            title={`${a.name} - ${meta.label} (${stateLabel})`}
          >
            <AgentAvatar name={a.name} department={a.department} working={isRunning} queued={isQueued} size={44} />
            <span className="text-xs text-dim hidden sm:block">
              {a.name}
              {isRunning && <span className="text-[var(--accent)]"> working…</span>}
              {isQueued && <span className="text-faint"> queued</span>}
            </span>
            <span className="sr-only">{`${a.name} is ${stateLabel}`}</span>
          </div>
        );
      })}
    </div>
  );
}
