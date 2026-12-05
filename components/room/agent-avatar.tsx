"use client";

const HUE: Record<string, string> = {
  creative: "var(--dept-creative)",
  budget: "var(--dept-budget)",
  runofshow: "var(--dept-runofshow)",
  clientcomms: "var(--dept-clientcomms)",
  boss: "var(--dept-boss)",
  custom: "var(--accent)",
};

function initials(name: string): string {
  return name
    .split(" ")
    .filter((w) => w !== "&")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/** Refined monogram avatar for every agent: quiet rounded square in the department hue. */
export function AgentAvatar({ name, department, working = false, queued = false, size = 40 }: { name: string; department: string; working?: boolean; queued?: boolean; size?: number }) {
  const hue = HUE[department] ?? HUE.custom;
  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center font-semibold text-white select-none"
      style={{
        width: size,
        height: size,
        borderRadius: Math.max(8, size * 0.28),
        background: hue,
        fontSize: Math.max(10, size * 0.34),
        letterSpacing: "0.02em",
        boxShadow: working
          ? `0 0 0 2px var(--bg), 0 0 0 4px ${hue}`
          : queued
            ? `0 0 0 2px var(--bg), 0 0 0 3px var(--border-strong)`
            : undefined,
      }}
      aria-hidden
    >
      {initials(name)}
      {working && (
        <span
          className="absolute inset-0 animate-ping"
          style={{ borderRadius: "inherit", border: `2px solid ${hue}`, opacity: 0.5 }}
        />
      )}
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
