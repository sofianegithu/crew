import { BRAND } from "@/lib/brand";

/** The one logo: five dots in a ring (the crew) plus the wordmark, set in the UI font. */
export function Logo({ size = 18 }: { size?: number }) {
  const r = size / 2;
  const dots = Array.from({ length: 5 }, (_, i) => {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    return { x: r + Math.cos(a) * r * 0.62, y: r + Math.sin(a) * r * 0.62 };
  });
  return (
    <span className="inline-flex items-center gap-2 font-semibold tracking-tight" style={{ fontSize: size }}>
      <svg width={size * 1.3} height={size * 1.3} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        {dots.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={size * 0.12} fill={i === 0 ? "var(--accent)" : "currentColor"} />
        ))}
      </svg>
      {BRAND}
    </span>
  );
}
