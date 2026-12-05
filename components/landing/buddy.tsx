"use client";

export type Kind = "creative" | "budget" | "show" | "comms" | "boss" | "custom";
export type BState = "queued" | "working" | "done";

/** Face anchor (x, y) and half eye spacing, in the 760px art space. */
const FACE: Record<Kind, { x: number; y: number; gap: number; s: number }> = {
  creative: { x: 372, y: 345, gap: 78, s: 1.15 },
  budget: { x: 380, y: 395, gap: 80, s: 1.1 },
  show: { x: 380, y: 345, gap: 64, s: 1 },
  comms: { x: 380, y: 350, gap: 80, s: 1.1 },
  boss: { x: 380, y: 300, gap: 58, s: 0.95 },
  custom: { x: 372, y: 345, gap: 78, s: 1.15 },
};
const DELAY: Record<Kind, number> = { creative: 0, budget: 0.5, show: 1.0, comms: 1.5, boss: 2.0, custom: 2.5 };
/** Art file and optional recolor per kind. Hired agents share the creative clay body, recolored so they read as their own character. */
const ART: Record<Kind, { src: string; filter?: string }> = {
  creative: { src: "creative" },
  budget: { src: "budget" },
  show: { src: "show" },
  comms: { src: "comms", filter: "hue-rotate(14deg) saturate(.92) brightness(1.04)" },
  boss: { src: "boss" },
  custom: { src: "creative", filter: "hue-rotate(158deg) saturate(.9) brightness(1.02)" },
};

/** A 3D clay agent with an animated SVG face. Loops like a GIF: breathing, blinking, glancing, cheering. */
export function Buddy({ kind, state, size = 120, className = "" }: { kind: Kind; state: BState; size?: number | string; className?: string }) {
  const f = FACE[kind];
  const d = DELAY[kind];
  const busy = state === "working";
  const happy = state === "done";
  const body = busy ? `bd-hop 0.95s ease-in-out ${d}s infinite` : happy ? `bd-hop 1.5s ease-in-out ${d}s infinite` : `bd-idle 3.4s ease-in-out ${d}s infinite`;
  const ey = f.y;
  const rx = 20 * f.s;
  const ry = 28 * f.s;
  const eye = (x: number, dir: number) =>
    happy ? (
      <path d={`M${x - 22 * f.s} ${ey + 8} Q${x} ${ey - 28 * f.s} ${x + 22 * f.s} ${ey + 5}`} stroke="#2b1410" strokeWidth={13 * f.s} strokeLinecap="round" fill="none" />
    ) : (
      <g className="bd" style={{ animation: `bd-blink 4.4s ease-in-out ${d}s infinite` }}>
        <g className={busy ? "bd" : undefined} style={busy ? { animation: `bd-look 2.2s ease-in-out ${d}s infinite` } : undefined}>
          <ellipse cx={x} cy={ey} rx={rx} ry={ry} fill="#2b1410" />
          <ellipse cx={x + 7 * f.s * dir} cy={ey - 10 * f.s} rx={7 * f.s} ry={8.5 * f.s} fill="#fff" />
          <circle cx={x - 6 * f.s * dir} cy={ey + 12 * f.s} r={3.4 * f.s} fill="#fff" opacity="0.7" />
        </g>
      </g>
    );
  const my = ey + 62 * f.s;
  return (
    <div className={`relative ${className}`} style={{ width: size, height: typeof size === "number" ? size : undefined, aspectRatio: "1" }} aria-hidden="true">
      <span className="absolute left-1/2 bottom-[2%] h-[6%] w-[52%] rounded-[50%] bg-black/25 blur-[6px] bd-shadow" style={{ animation: `bd-shadow ${busy ? 0.95 : happy ? 1.5 : 3.4}s ease-in-out ${d}s infinite` }} />
      <div className="absolute inset-0 bd-body" style={{ animation: body }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/buddies/${ART[kind].src}.webp`} alt="" width={760} height={760} className="absolute inset-0 w-full h-full select-none" style={ART[kind].filter ? { filter: ART[kind].filter } : undefined} draggable={false} />
        <svg viewBox="0 0 760 760" className="absolute inset-0 w-full h-full overflow-visible">
          <ellipse cx={f.x - f.gap - 38 * f.s} cy={my - 12 * f.s} rx={24 * f.s} ry={14 * f.s} fill="#ff2d55" opacity={happy ? 0.38 : 0.24} />
          <ellipse cx={f.x + f.gap + 38 * f.s} cy={my - 12 * f.s} rx={24 * f.s} ry={14 * f.s} fill="#ff2d55" opacity={happy ? 0.38 : 0.24} />
          {eye(f.x - f.gap, -1)}
          {eye(f.x + f.gap, 1)}
          {busy ? (
            <ellipse cx={f.x} cy={my + 2} rx={17 * f.s} ry={14 * f.s} fill="#2b1410" />
          ) : (
            <path d={`M${f.x - (happy ? 36 : 28) * f.s} ${my - 8} Q${f.x} ${my + (happy ? 50 : 32) * f.s} ${f.x + (happy ? 36 : 28) * f.s} ${my - 6}`} stroke="#2b1410" strokeWidth={11 * f.s} strokeLinecap="round" fill={happy ? "#2b1410" : "none"} />
          )}
        </svg>
        {busy && (
          <span className="absolute top-[2%] right-[0%] flex gap-[3px] rounded-full bg-white px-[6px] py-[4px] shadow-md">
            {[0, 1, 2].map((i) => <span key={i} className="block size-[5px] rounded-full bg-[#f04e1c]" style={{ animation: `bd-dot 1s ease-in-out ${i * 0.15}s infinite` }} />)}
          </span>
        )}
        {happy && (
          <svg viewBox="0 0 40 40" className="absolute left-[2%] top-[4%] w-[16%] bd" style={{ animation: `bd-twinkle 1.1s ease-in-out ${d}s infinite` }}>
            <path d="M20 2 L24 16 L38 20 L24 24 L20 38 L16 24 L2 20 L16 16Z" fill="#ffe08a" stroke="#f5a623" strokeWidth="1.2" />
          </svg>
        )}
      </div>
    </div>
  );
}
