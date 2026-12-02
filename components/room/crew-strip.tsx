"use client";

import { DEPARTMENT_META } from "@/lib/agents/starter-library";
import { usePresence } from "./use-presence";
import type { RoomAgent } from "./team-room";

/** Crew avatars with live status rings: thinking (running) / queued / idle. */
export function CrewStrip({ projectId, agents }: { projectId: string; agents: RoomAgent[] }) {
  const { running, queued } = usePresence(projectId);
  return (
    <div
      className="flex items-center gap-3 px-5 py-2.5 border-b border-[var(--border)] overflow-x-auto"
      aria-label="Crew"
    >
      {agents.map((a) => {
        const meta = DEPARTMENT_META[a.department] ?? DEPARTMENT_META.custom;
        const isRunning = running.includes(a.id);
        const isQueued = !isRunning && queued.includes(a.id);
        const stateLabel = isRunning ? "thinking" : isQueued ? "queued" : "idle";
        return (
          <div
            key={a.id}
            className="flex items-center gap-2 shrink-0"
            style={{ ["--dept-color" as string]: meta.hue }}
            title={`${a.name} - ${meta.label} (${stateLabel})`}
          >
            <span
              className={`w-8 h-8 rounded-full ${
                isRunning ? "ring-thinking" : isQueued ? "ring-waiting" : "ring-idle"
              } flex items-center justify-center text-[11px] font-medium bg-[var(--panel-raised)]`}
              style={{ color: meta.hue }}
              aria-hidden
            >
              {a.name
                .split(" ")
                .map((w: string) => w[0])
                .slice(0, 2)
                .join("")}
            </span>
            <span className="text-xs text-dim hidden sm:block">
              {a.name}
              {isRunning && <span className="text-faint"> thinking...</span>}
              {isQueued && <span className="text-faint"> queued</span>}
            </span>
            <span className="sr-only">{`${a.name} is ${stateLabel}`}</span>
          </div>
        );
      })}
    </div>
  );
}
