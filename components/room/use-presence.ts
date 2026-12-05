"use client";

import { useEffect, useState } from "react";

export interface Presence {
  running: string[];
  queued: string[];
  phases: Record<string, string>;
}

const EMPTY: Presence = { running: [], queued: [], phases: {} };

/** Polls which agents are currently running or queued for a project. */
export function usePresence(projectId: string, intervalMs = 4000): Presence {
  const [presence, setPresence] = useState<Presence>(EMPTY);
  useEffect(() => {
    let cancelled = false;
    async function tick() {
      try {
        const res = await fetch(`/api/projects/${projectId}/presence`);
        if (!res.ok) return;
        const j = (await res.json()) as Presence;
        if (!cancelled && j) {
          setPresence({ running: j.running ?? [], queued: j.queued ?? [], phases: j.phases ?? {} });
        }
      } catch {
        // ignore transient failures
      }
    }
    tick();
    const t = setInterval(tick, intervalMs);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, [projectId, intervalMs]);
  return presence;
}
