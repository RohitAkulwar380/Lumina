import { COLORS } from "../../constants/theme";

interface Point {
  x: number;
  y: number;
  r: number;
  color: string;
}

interface ScatterProps {
  points: Point[];
}

export function Scatter({ points }: ScatterProps) {
  const W = 320, H = 160, pad = 24;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", display: "block" }}>
      {[0.25, 0.5, 0.75].map(t => (
        <line key={t} x1={pad} x2={W - pad} y1={H - pad - (t * (H - pad * 2))} y2={H - pad - (t * (H - pad * 2))}
          stroke={COLORS.sandDark} strokeWidth="1" />
      ))}
      {points.map((p, i) => (
        <circle key={i} cx={pad + p.x * (W - pad * 2)} cy={H - pad - p.y * (H - pad * 2)}
          r={p.r} fill={p.color} opacity="0"
          style={{ animation: `popIn 0.3s ${i * 0.012}s ease forwards` }} />
      ))}
      <text x={W - pad} y={H - 5} fontSize="9" fill={COLORS.inkSoft} fontFamily="DM Sans">Energy →</text>
      <text x={4} y={pad} fontSize="9" fill={COLORS.inkSoft} fontFamily="DM Sans">Valence ↑</text>
    </svg>
  );
}
