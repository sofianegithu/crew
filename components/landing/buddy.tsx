"use client";

import { useId } from "react";

export type Kind = "creative" | "budget" | "show" | "comms" | "boss";
export type BState = "queued" | "working" | "done";

const COLORS: Record<Kind, [string, string]> = {
  creative: ["#ff7a45", "#f04e1c"],
  budget: ["#ffc13d", "#f59a0b"],
  show: ["#ff9a62", "#ee6a2f"],
  comms: ["#ff6b5f", "#e53e3e"],
  boss: ["#e8683a", "#b8321a"],
};
const DELAY: Record<Kind, number> = { creative: 0, budget: 0.6, show: 1.1, comms: 1.7, boss: 2.3 };

/** A happy little digital employee. Pure SVG + CSS keyframes, so it loops like a GIF. */
export function Buddy({ kind, state, size = 96 }: { kind: Kind; state: BState; size?: number }) {
  const id = useId().replace(/:/g, "");
  const [c1, c2] = COLORS[kind];
  const d = DELAY[kind];
  const ey = kind === "show" ? 56 : kind === "comms" ? 50 : 49;
  const my = ey + 14;
  const bodyAnim = state === "working" ? `bd-hop 0.9s ease-in-out ${d}s infinite` : state === "done" ? `bd-hop 1.4s ease-in-out ${d}s infinite` : `bd-idle 3.2s ease-in-out ${d}s infinite`;
  const happy = state === "done";
  const busy = state === "working";
  const body = (() => {
    switch (kind) {
      case "creative": return <circle cx="50" cy="54" r="36" fill={`url(#b${id})`} />;
      case "budget": return <rect x="14" y="18" width="72" height="68" rx="26" fill={`url(#b${id})`} />;
      case "show": return <path d="M14 84 L14 56 Q14 20 50 20 Q86 20 86 56 L86 84 Q86 88 82 88 L18 88 Q14 88 14 84Z" fill={`url(#b${id})`} />;
      case "comms": return <g fill={`url(#b${id})`}><rect x="11" y="20" width="78" height="62" rx="30" /><path d="M30 78 L22 94 L46 80Z" /></g>;
      case "boss": return <polygon points="50,14 85,33 85,71 50,90 15,71 15,33" fill={`url(#b${id})`} stroke={`url(#b${id})`} strokeWidth="9" strokeLinejoin="round" />;
    }
  })();
  const eye = (x: number, mirror = 1) =>
    happy ? (
      <path d={`M${x - 6} ${ey + 2} Q${x} ${ey - 7} ${x + 6} ${ey + 2}`} stroke="#2a1510" strokeWidth="3.6" strokeLinecap="round" fill="none" />
    ) : (
      <g className="bd" style={{ animation: `bd-blink 4.2s ease-in-out ${d}s infinite` }}>
        <ellipse cx={x + (busy ? 2.5 * mirror : 0)} cy={ey} rx="5.6" ry="7.4" fill="#2a1510" />
        <circle cx={x + (busy ? 2.5 * mirror : 0) + 1.8} cy={ey - 2.6} r="2.1" fill="#fff" />
      </g>
    );
  return (
    <svg viewBox="0 0 100 110" width={size} height={size * 1.1} aria-hidden="true" className="overflow-visible">
      <defs>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} />
        </linearGradient>
      </defs>
      <ellipse cx="50" cy="100" rx="26" ry="4.5" fill="#000" opacity="0.16" className="bd" style={{ animation: `bd-shadow ${busy ? 0.9 : state === "done" ? 1.4 : 3.2}s ease-in-out ${d}s infinite` }} />
      <g className="bd" style={{ animation: bodyAnim }}>
        {/* arms */}
        <g className="bd" style={{ transformOrigin: "20px 62px", animation: happy ? `bd-cheerL 1.4s ease-in-out ${d}s infinite` : kind === "creative" ? `bd-wave 2.4s ease-in-out ${d}s infinite` : undefined }}>
          <circle cx="13" cy="64" r="7" fill={c2} />
        </g>
        <g className="bd" style={{ transformOrigin: "80px 62px", animation: happy ? `bd-cheerR 1.4s ease-in-out ${d}s infinite` : undefined }}>
          <circle cx="87" cy="64" r="7" fill={c2} />
        </g>
        {body}
        <ellipse cx="36" cy="32" rx="14" ry="7" fill="#fff" opacity="0.28" transform="rotate(-24 36 32)" />
        {eye(38, -1)}{eye(62, 1)}
        <ellipse cx="29" cy={my - 2} rx="5" ry="3.2" fill="#ff3d5a" opacity="0.28" />
        <ellipse cx="71" cy={my - 2} rx="5" ry="3.2" fill="#ff3d5a" opacity="0.28" />
        {busy ? <ellipse cx="50" cy={my + 1} rx="4.2" ry="3.4" fill="#2a1510" /> : <path d={`M${happy ? 40 : 43} ${my - 2} Q50 ${my + (happy ? 12 : 8)} ${happy ? 60 : 57} ${my - 2}`} stroke="#2a1510" strokeWidth="3.2" strokeLinecap="round" fill="none" />}
        {/* accessories */}
        {kind === "creative" && (
          <g className="bd" style={{ transformOrigin: "78px 16px", animation: `bd-twinkle 1.8s ease-in-out ${d}s infinite` }}>
            <path d="M78 4 L81 13 L90 16 L81 19 L78 28 L75 19 L66 16 L75 13Z" fill="#ffe08a" stroke="#f5a623" strokeWidth="1" />
          </g>
        )}
        {kind === "budget" && (
          <g className="bd" style={{ animation: `bd-float 2s ease-in-out ${d}s infinite` }}>
            <circle cx="50" cy="9" r="9" fill="#ffd25e" stroke="#e8920a" strokeWidth="2" />
            <rect x="48.4" y="3.5" width="3.2" height="11" rx="1.6" fill="#e8920a" />
          </g>
        )}
        {kind === "show" && (
          <g>
            <circle cx="76" cy="16" r="10" fill="#fff" stroke="#2a1510" strokeWidth="2.2" />
            <g className="bd" style={{ transformOrigin: "76px 16px", animation: `bd-spin ${busy ? 1.6 : 6}s linear infinite` }}>
              <rect x="75" y="9" width="2" height="8" rx="1" fill="#2a1510" />
            </g>
            <circle cx="76" cy="16" r="1.6" fill="#ee6a2f" />
          </g>
        )}
        {kind === "comms" && (
          <g className="bd" style={{ transformOrigin: "78px 12px", animation: `bd-pop 3s ease-in-out ${d}s infinite` }}>
            <rect x="62" y="0" width="28" height="18" rx="9" fill="#fff" />
            <path d="M68 17 L66 24 L74 17Z" fill="#fff" />
            <circle cx="70" cy="9" r="2" fill="#e53e3e" /><circle cx="76" cy="9" r="2" fill="#e53e3e" /><circle cx="82" cy="9" r="2" fill="#e53e3e" />
          </g>
        )}
        {kind === "boss" && (
          <g className="bd" style={{ animation: `bd-float 2.6s ease-in-out ${d}s infinite` }}>
            <path d="M36 12 L40 -2 L46 8 L50 -4 L54 8 L60 -2 L64 12Z" fill="#ffd25e" stroke="#e8920a" strokeWidth="1.8" strokeLinejoin="round" />
          </g>
        )}
        {happy && (
          <g>
            <path className="bd" style={{ transformOrigin: "14px 28px", animation: `bd-twinkle 1.1s ease-in-out ${d}s infinite` }} d="M14 22 L16 27 L21 28 L16 30 L14 35 L12 30 L7 28 L12 27Z" fill="#ffe08a" />
          </g>
        )}
      </g>
    </svg>
  );
}
