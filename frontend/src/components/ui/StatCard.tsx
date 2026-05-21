import { COLORS } from "../../constants/theme";
import { Panel } from "./Panel";

interface StatCardProps {
  label: string;
  value: string | number;
  delta: string;
  delay?: number;
}

export function StatCard({ label, value, delta, delay = 0 }: StatCardProps) {
  return (
    <Panel delay={delay}>
      <div className="panel-title">{label}</div>
      <div style={{ fontFamily: "'DM Serif Display',serif", fontSize: "2rem", color: COLORS.ink, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: "0.75rem", color: COLORS.sage, marginTop: "0.3rem", fontWeight: 500 }}>{delta}</div>
    </Panel>
  );
}
