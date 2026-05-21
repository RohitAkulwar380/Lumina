import { COLORS } from "../../constants/theme";

interface BarChartProps {
  values: number[];
  labels: string[];
  colors?: string[];
}

export function BarChart({ values, labels, colors: barColors }: BarChartProps) {
  const max = Math.max(...values);
  return (
    <div style={{ display: "flex", gap: 4, alignItems: "flex-end", height: 80 }}>
      {values.map((v, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, height: "100%", justifyContent: "flex-end" }}>
          <div
            className="v-bar"
            style={{
              width: "100%",
              background: barColors ? barColors[i] : COLORS.sage,
              height: `${(v / max) * 72}px`,
              animationDelay: `${i * 0.08}s`
            }}
          />
          <span style={{ fontSize: "0.6rem", color: COLORS.inkSoft }}>{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}
