import { COLORS } from "../../constants/theme";

interface Segment {
  label: string;
  pct: number;
  color: string;
}

interface DonutProps {
  data: Segment[];
}

export function Donut({ data }: DonutProps) {
  const r = 34, cx = 56, cy = 56, circ = 2 * Math.PI * r;
  const total = data.reduce((a, b) => a + b.pct, 0);
  let offset = 0;
  
  const segs = data.map((d, i) => {
    const frac = d.pct / total;
    const dash = frac * circ;
    const seg = { ...d, dash, offset, idx: i };
    offset += dash;
    return seg;
  });

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
      <svg viewBox="0 0 112 112" width="110" height="110" style={{ flexShrink: 0 }}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={COLORS.sandMid} strokeWidth="17" />
        {segs.map((s) => {
          const rot = (s.offset / circ) * 360 - 90;
          return (
            <circle key={s.idx} cx={cx} cy={cy} r={r} fill="none"
              stroke={s.color} strokeWidth="17"
              strokeDasharray={`${s.dash} ${circ - s.dash}`}
              strokeDashoffset={circ * 0.25}
              transform={`rotate(${rot} ${cx} ${cy})`}
              style={{ opacity: 0, animation: `popIn 0.5s ${s.idx * 0.1}s ease forwards` }}
            />
          );
        })}
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
        {data.map((d, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: d.color, flexShrink: 0 }} />
            <span style={{ fontSize: "0.75rem", color: COLORS.inkSoft }}>{d.label}</span>
            <span style={{ fontSize: "0.75rem", fontWeight: 500, color: COLORS.ink, marginLeft: "0.2rem" }}>{d.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
