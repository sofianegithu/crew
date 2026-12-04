"use client";

import { Buddy, type Kind } from "@/components/landing/buddy";

const KIND: Record<string, Kind> = { creative: "creative", budget: "budget", runofshow: "show", clientcomms: "comms", boss: "boss" };

/** Agent avatar in the landing look: the 3D clay buddy for built-in departments, a warm initials chip for custom agents. */
export function AgentAvatar({ name, department, working = false, queued = false, size = 40 }: { name: string; department: string; working?: boolean; queued?: boolean; size?: number }) {
  const kind = KIND[department];
  const ring = working ? "ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--bg)]" : queued ? "ring-1 ring-[var(--border-strong)]" : "";
  const inner = kind ? (
    <Buddy kind={kind} state={working ? "working" : "queued"} size={size} />
  ) : (
    <span
      className={`flex items-center justify-center rounded-full text-[11px] font-medium bg-[var(--accent-soft)] text-[var(--accent)] ${working ? "animate-pulse" : ""}`}
      style={{ width: size, height: size }}
      aria-hidden
    >
      {name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
    </span>
  );
  return (
    <span className={`relative inline-flex shrink-0 rounded-full ${kind ? "" : ring}`} style={{ width: size, height: size }} aria-hidden>
      {working && kind && <span className="absolute inset-[-3px] rounded-full border-2 border-[var(--accent)] opacity-60 animate-ping" />}
      {inner}
    </span>
  );
}

/** Three bouncing dots used in the "working" bubble. */
export function WorkingDots() {
  return (
    <span className="inline-flex items-center gap-1" aria-hidden>
      {[0, 1, 2].map((i) => <span key={i} className="typing-dot" style={{ animationDelay: `${i * 150}ms` }} />)}
    </span>
  );
}
