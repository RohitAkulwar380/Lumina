import { COLORS } from "../../constants/theme";

interface StatBarProps {
  label: string;
  value?: number; // new raw count prop
  val?: number;   // legacy prop
  percent?: number; // new percentage prop (0-1)
  color: string;
  delay?: number;
}

export function StatBar({ label, value, val, percent, color, delay = 0 }: StatBarProps) {
  const displayValue = value ?? val ?? 0;
  const displayPercent = percent ?? (typeof val === 'number' ? val : 0);

  return (
    <div style={{ display: "flex", alignItems: "center", padding: "0.6rem 0", borderBottom: `1px solid ${COLORS.sandMid}` }}>
      <span style={{ flex: 1, fontSize: "0.82rem", color: COLORS.ink }}>{label}</span>
      <div style={{ flex: 2, height: 6, background: COLORS.sandMid, borderRadius: 99, overflow: "hidden", margin: "0 0.65rem" }}>
        <div className="stat-bar-fill" style={{ width: `${displayPercent * 100}%`, background: color, animationDelay: `${delay}s` }} />
      </div>
      <span style={{ fontSize: "0.78rem", color: COLORS.inkSoft, fontWeight: 500, minWidth: 40, textAlign: "right" }}>
        {typeof displayValue === 'number' ? displayValue.toLocaleString() : displayValue}
      </span>
    </div>
  );
}
