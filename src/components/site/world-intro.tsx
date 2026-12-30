import type { World } from "@/lib/content/schema";

// Plays every time a project page opens, then lifts away. Pure SVG + CSS:
// nothing waits on JS, and reduced-motion users never see it.

function Speedometer() {
  // Arc from 210° to -30° (240° sweep), ticks every 20°, needle sweeps up.
  const ticks = Array.from({ length: 13 }, (_, i) => 210 - i * 20);
  const pt = (deg: number, r: number) => {
    const a = (deg * Math.PI) / 180;
    return [100 + r * Math.cos(a), 110 - r * Math.sin(a)].map((n) => n.toFixed(2));
  };
  const [sx, sy] = pt(210, 78);
  const [ex, ey] = pt(-30, 78);
  return (
    <svg viewBox="0 0 200 170" className="wi-svg">
      <path className="wi-draw" d={`M${sx} ${sy} A78 78 0 1 1 ${ex} ${ey}`} pathLength={1} />
      {ticks.map((deg, i) => {
        const [x1, y1] = pt(deg, 70);
        const [x2, y2] = pt(deg, i % 3 === 0 ? 58 : 64);
        return (
          <line key={deg} className="wi-tick" x1={x1} y1={y1} x2={x2} y2={y2} style={{ animationDelay: `${0.5 + i * 0.04}s` }} />
        );
      })}
      <g className="wi-needle">
        <line x1="100" y1="110" x2="100" y2="48" />
        <circle cx="100" cy="110" r="7" />
      </g>
    </svg>
  );
}

function Parcel() {
  return (
    <svg viewBox="0 0 200 170" className="wi-svg">
      <path className="wi-draw" d="M40 70 L100 92 L160 70 L160 140 L100 162 L40 140 Z M100 92 L100 162" pathLength={1} />
      <path className="wi-flap wi-flap-l" d="M40 70 L100 92 L78 112 L18 90 Z" />
      <path className="wi-flap wi-flap-r" d="M160 70 L100 92 L122 112 L182 90 Z" />
      <g className="wi-tag">
        <path d="M86 8 L114 8 L120 20 L120 52 L80 52 L80 20 Z" />
        <circle cx="100" cy="20" r="3.5" />
        <text x="100" y="42" textAnchor="middle">%</text>
      </g>
    </svg>
  );
}

function Aperture() {
  const blades = Array.from({ length: 6 }, (_, i) => i * 60);
  return (
    <svg viewBox="0 0 200 170" className="wi-svg">
      <circle className="wi-draw" cx="100" cy="85" r="70" pathLength={1} />
      <g className="wi-iris">
        {blades.map((deg) => (
          <path key={deg} transform={`rotate(${deg} 100 85)`} d="M100 85 L100 15 A70 70 0 0 1 160.6 50 Z" />
        ))}
      </g>
      <circle className="wi-hole" cx="100" cy="85" r="22" />
    </svg>
  );
}

const SCENES: Record<World, () => React.ReactNode> = {
  automotive: Speedometer,
  commerce: Parcel,
  photo: Aperture,
};

export function WorldIntro({ world, label }: { world: World; label: string }) {
  const Scene = SCENES[world];
  return (
    <div className={`world-intro world-${world}`} aria-hidden>
      <div className="wi-stage">
        <Scene />
        <p className="wi-label mono">{label}</p>
      </div>
    </div>
  );
}
