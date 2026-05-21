import { COLORS } from "../../constants/theme";

interface LineChartProps {
  series: number[];
  labels: string[];
}

export function LineChart({ series, labels }: LineChartProps) {
  const W = 400, H = 130, pl = 32, pr = 12, pt = 10, pb = 25;
  const iw = W - pl - pr, ih = H - pt - pb;
  
  if (!series || series.length === 0) return null;

  const dataMax = Math.max(...series, 10);
  const max = dataMax * 1.1; // Add 10% headroom

  const toD = (data: number[]) => {
    if (data.length < 2) return "";
    return data.map((v, i) =>
      `${i === 0 ? "M" : "L"} ${pl + (i / (data.length - 1)) * iw} ${pt + ih - (v / max) * ih}`
    ).join(" ");
  };

  // Show only a subset of labels if there are many
  const labelIndices = series.length > 12 
    ? [0, Math.floor(series.length / 4), Math.floor(series.length / 2), Math.floor(series.length * 3 / 4), series.length - 1]
    : labels.map((_, i) => i);
  
  const getX = (i: number) => series.length > 1 ? pl + (i / (series.length - 1)) * iw : pl + iw / 2;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", display: "block" }}>
      {/* Horizontal Grid Lines */}
      {[0, 0.5, 1].map(t => (
        <line key={t} x1={pl} x2={W - pr} y1={pt + ih * (1 - t)} y2={pt + ih * (1 - t)}
          stroke={COLORS.sandDark} strokeWidth="0.5" opacity="0.5" />
      ))}
      
      {/* Labels */}
      {labelIndices.map(i => (
        <text key={i} x={getX(i)} y={H - 5} fontSize="7" fill={COLORS.inkSoft} textAnchor="middle" fontFamily="DM Sans">
          {labels[i]?.split('-')[1] || labels[i]}
        </text>
      ))}

      {/* Main Path */}
      <path d={toD(series)} fill="none" stroke={COLORS.bark} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
        style={{ strokeDasharray: 1000, strokeDashoffset: 1000, animation: "drawDash 1.5s ease-out forwards" }} />
      
      {/* Points for better visibility on sparse data */}
      {series.length < 30 && series.map((v, i) => (
        <circle key={i} cx={getX(i)} cy={pt + ih - (v / max) * ih} r="2" fill={COLORS.bark} />
      ))}
    </svg>
  );
}
