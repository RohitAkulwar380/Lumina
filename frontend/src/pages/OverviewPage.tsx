import { COLORS } from "../constants/theme";
import { Panel } from "../components/ui/Panel";
import { StatCard } from "../components/ui/StatCard";
import { StatBar } from "../components/ui/StatBar";
import { BarChart } from "../components/charts/BarChart";
import { CalHeatmap } from "../components/charts/CalHeatmap";
import { MusicIcon, TrendUpIcon, MoonIcon, SparklesIcon } from "../components/ui/Icons";

import type { SessionInfo } from "../App";

interface OverviewPageProps {
  sessionInfo: SessionInfo | null;
}

export function OverviewPage({ sessionInfo }: OverviewPageProps) {
  const insights = [
    { icon: <MusicIcon style={{ width: 14, height: 14 }} />, text: "You listen most during peak work hours (2–5pm)", tag: "Music", bg: COLORS.roseLight, color: COLORS.rose },
    { icon: <TrendUpIcon style={{ width: 14, height: 14 }} />, text: "May revenue exceeds your 90-day rolling average", tag: "Sales", bg: COLORS.sageLight, color: COLORS.sage },
    { icon: <MoonIcon style={{ width: 14, height: 14 }} />, text: "Late-night listening correlates with low-energy tracks", tag: "Pattern", bg: COLORS.plumLight, color: COLORS.plum },
    { icon: <SparklesIcon style={{ width: 14, height: 14 }} />, text: "Tuesday is your highest activity day across all sources", tag: "Combined", bg: COLORS.amberLight, color: COLORS.amber },
  ];

  const sources = [
    { name: "Spotify Streams", val: 67, color: COLORS.sage },
    { name: "CSV Sales Data", val: 89, color: COLORS.bark },
    { name: "Activity Logs", val: 45, color: COLORS.amber },
  ];

  return (
    <div style={{ padding: "1rem", display: "flex", flexDirection: "column", gap: "1rem" }} className="page-enter">
      <div className="fade-up" style={{ animationDelay: "0.05s" }}>
        <div style={{ fontSize: "0.65rem", fontWeight: 500, letterSpacing: "0.14em", textTransform: "uppercase", color: COLORS.bark }}>Combined Intelligence</div>
        <h1 style={{ fontFamily: "'DM Serif Display',serif", fontSize: "1.75rem", color: COLORS.ink, fontWeight: 400 }}>
          Your <em style={{ fontStyle: "italic", color: COLORS.bark }}>Patterns</em>
        </h1>
        <p style={{ fontSize: "0.8rem", color: COLORS.inkSoft, marginTop: 4 }}>Across all connected data sources</p>
      </div>

      <div className="stats-grid">
        <StatCard label="Sources" value="2" delta="CSV + Spotify" delay={0.1} />
        <StatCard label="Records" value="5.1k" delta="All sources" delay={0.15} />
        <StatCard label="Insights" value="14" delta="3 new this week" delay={0.2} />
      </div>

      <Panel delay={0.28}>
        <div className="panel-title">Insight Feed</div>
        {insights.map((ins, i) => (
          <div key={i} className="insight-item" style={{ animationDelay: `${0.32 + i * 0.07}s` }}>
            <div style={{ width: 30, height: 30, borderRadius: 8, background: ins.bg,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "0.9rem", flexShrink: 0, color: ins.color, fontWeight: 700 }}>
              {ins.icon}
            </div>
            <div>
              <div style={{ fontSize: "0.8rem", color: COLORS.ink, lineHeight: 1.45 }}>{ins.text}</div>
              <span style={{ fontSize: "0.65rem", fontWeight: 500, letterSpacing: "0.08em",
                textTransform: "uppercase", color: COLORS.inkSoft }}>{ins.tag}</span>
            </div>
          </div>
        ))}
      </Panel>

      <Panel delay={0.45}>
        <div className="panel-title">Activity Heatmap — Last 12 Weeks</div>
        <CalHeatmap />
        <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", marginTop: "0.5rem" }}>
          <span style={{ fontSize: "0.65rem", color: COLORS.inkSoft }}>Less</span>
          {[COLORS.sandMid, "#B8D8C2", COLORS.sage, "#3D8055", "#2A6040"].map((c, i) => (
            <div key={i} style={{ width: 10, height: 10, borderRadius: 2, background: c }} />
          ))}
          <span style={{ fontSize: "0.65rem", color: COLORS.inkSoft }}>More</span>
        </div>
      </Panel>

      <Panel delay={0.52}>
        <div className="panel-title">Source Completeness</div>
        {sources.map((s, i) => (
          <StatBar key={i} label={s.name} value={s.val} percent={s.val / 100} color={s.color} delay={0.55 + i * 0.07} />
        ))}
      </Panel>

      <Panel delay={0.62}>
        <div className="panel-title">Weekly Rhythm</div>
        <BarChart
          values={[62, 88, 75, 91, 84, 45, 38]}
          labels={["M", "T", "W", "T", "F", "S", "S"]}
          colors={["#D4C9B5", COLORS.bark, "#D4C9B5", COLORS.bark, "#D4C9B5", "#D4C9B5", "#D4C9B5"]}
        />
      </Panel>
    </div>
  );
}
