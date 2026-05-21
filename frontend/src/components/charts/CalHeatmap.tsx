import { COLORS } from "../../constants/theme";

export function CalHeatmap() {
  const cols = 84, rows = 7, cw = 7, ch = 7, gap = 2;
  const shades = [COLORS.sandMid, "#B8D8C2", COLORS.sage, "#3D8055", "#2A6040"];
  const cells = [];
  const seed = 42;
  let s = seed;
  const rand = () => { s = (s * 1664525 + 1013904223) & 0xffffffff; return (s >>> 0) / 0xffffffff; };
  
  for (let c = 0; c < cols; c++)
    for (let rr = 0; rr < rows; rr++)
      cells.push({ c, r: rr, v: Math.floor(Math.pow(rand(), 1.8) * 5) });
      
  const W = cols * (cw + gap) + 10, H = rows * (ch + gap) + 16;
  
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", display: "block" }}>
      {cells.map((cell, i) => (
        <rect key={i}
          x={cell.c * (cw + gap) + 5} y={cell.r * (ch + gap) + 5}
          width={cw} height={ch} rx="2"
          fill={shades[cell.v]}
          style={{ opacity: 0, animation: `popIn 0.2s ${i * 0.001}s ease forwards` }}
        />
      ))}
    </svg>
  );
}
