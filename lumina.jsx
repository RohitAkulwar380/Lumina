import { useState, useEffect, useRef } from "react";

const COLORS = {
  sand:       "#F5F0E8",
  sandMid:    "#EAE3D5",
  sandDark:   "#D4C9B5",
  bark:       "#7A5C3A",
  ink:        "#2A2218",
  inkSoft:    "#7A6E60",
  sage:       "#5E9E72",
  sageLight:  "#C8E6D0",
  rose:       "#C46B5A",
  roseLight:  "#F5D8D3",
  amber:      "#C4903A",
  amberLight: "#F5E5C0",
  plum:       "#7A4E8A",
  plumLight:  "#E8D5F0",
  cream:      "#FDFAF5",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'DM Sans', sans-serif; background: ${COLORS.sand}; color: ${COLORS.ink}; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-thumb { background: ${COLORS.sandDark}; border-radius: 99px; }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(14px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeRight {
    from { opacity: 0; transform: translateX(-10px); }
    to   { opacity: 1; transform: translateX(0); }
  }
  @keyframes growBar {
    from { width: 0; }
  }
  @keyframes growBarV {
    from { height: 0; }
  }
  @keyframes popIn {
    from { opacity: 0; transform: scale(0.85); }
    to   { opacity: 1; transform: scale(1); }
  }
  @keyframes drawDash {
    from { stroke-dashoffset: 600; }
    to   { stroke-dashoffset: 0; }
  }

  .fade-up   { animation: fadeUp 0.5s ease both; }
  .fade-right { animation: fadeRight 0.4s ease both; }
  .pop-in    { animation: popIn 0.4s ease both; }

  .page-enter { animation: fadeUp 0.4s ease both; }

  .panel {
    background: ${COLORS.cream};
    border: 1px solid ${COLORS.sandDark};
    border-radius: 16px;
    padding: 1.25rem;
    animation: fadeUp 0.45s ease both;
  }

  .panel-title {
    font-size: 0.68rem;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: ${COLORS.inkSoft};
    margin-bottom: 0.65rem;
  }

  .stat-bar-fill {
    height: 100%;
    border-radius: 99px;
    animation: growBar 1s cubic-bezier(0.16,1,0.3,1) both;
  }

  .v-bar {
    border-radius: 4px 4px 0 0;
    animation: growBarV 0.9s cubic-bezier(0.16,1,0.3,1) both;
    align-self: flex-end;
  }

  .song-row {
    display: flex; align-items: center; gap: 0.75rem;
    padding: 0.6rem 0;
    border-bottom: 1px solid ${COLORS.sandMid};
    animation: fadeRight 0.4s ease both;
  }
  .song-row:last-child { border-bottom: none; }

  .insight-item {
    display: flex; gap: 0.75rem; align-items: flex-start;
    padding: 0.65rem 0;
    border-bottom: 1px solid ${COLORS.sandMid};
    animation: fadeRight 0.4s ease both;
  }
  .insight-item:last-child { border-bottom: none; }

  .bottom-nav {
    position: fixed; bottom: 0; left: 0; right: 0;
    background: rgba(245,240,232,0.95);
    backdrop-filter: blur(16px);
    border-top: 1px solid ${COLORS.sandDark};
    display: flex;
    padding-bottom: env(safe-area-inset-bottom, 0px);
    z-index: 100;
  }

  .btab {
    flex: 1; display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    gap: 3px; padding: 0.6rem 0.25rem;
    border: none; background: transparent;
    font-family: inherit; cursor: pointer;
    font-size: 0.6rem; font-weight: 500;
    color: ${COLORS.inkSoft};
    transition: color 0.18s;
    -webkit-tap-highlight-color: transparent;
    min-height: 56px;
  }
  .btab.active { color: ${COLORS.ink}; }
  .btab-icon { font-size: 1.1rem; line-height: 1; }
  .btab-dot {
    width: 4px; height: 4px; border-radius: 50%;
    background: ${COLORS.bark};
    margin-top: 2px;
    opacity: 0; transition: opacity 0.18s;
  }
  .btab.active .btab-dot { opacity: 1; }

  .badge {
    display: inline-block;
    padding: 0.15rem 0.55rem;
    border-radius: 99px;
    font-size: 0.68rem;
    font-weight: 500;
  }

  table { width: 100%; border-collapse: collapse; }
  th {
    font-size: 0.65rem; font-weight: 500; letter-spacing: 0.08em;
    text-transform: uppercase; color: ${COLORS.inkSoft};
    padding: 0.45rem 0.6rem; text-align: left;
    border-bottom: 1.5px solid ${COLORS.sandDark};
    white-space: nowrap;
  }
  td {
    font-size: 0.8rem; color: ${COLORS.ink};
    padding: 0.55rem 0.6rem;
    border-bottom: 1px solid ${COLORS.sandMid};
  }
  tr:last-child td { border-bottom: none; }

  .upload-zone {
    border: 2px dashed ${COLORS.sandDark};
    border-radius: 14px; padding: 2rem 1.25rem;
    text-align: center; cursor: pointer;
    transition: border-color 0.2s, background 0.2s;
    background: ${COLORS.cream};
  }
  .upload-zone:hover { border-color: ${COLORS.bark}; background: ${COLORS.sand}; }

  .mood-tag {
    padding: 0.25rem 0.65rem;
    border-radius: 99px;
    font-size: 0.72rem;
    font-weight: 500;
    border: 1.5px solid transparent;
  }

  .hero-card {
    background: ${COLORS.cream};
    border: 1px solid ${COLORS.sandDark};
    border-radius: 14px;
    padding: 1.1rem 1.25rem;
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s;
    animation: popIn 0.4s ease both;
    -webkit-tap-highlight-color: transparent;
  }
  .hero-card:active { transform: scale(0.97); }
`;

// ── helpers ──
function useCountUp(target, active, prefix = "", suffix = "") {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!active) return;
    let start = null;
    const dur = 1200;
    const step = ts => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 4);
      setVal(Math.round(ease * target));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [active, target]);
  return prefix + val.toLocaleString() + suffix;
}

// ── sub-components ──

function StatBar({ label, val, color, delay = 0 }) {
  return (
    <div style={{ display:"flex", alignItems:"center", padding:"0.6rem 0", borderBottom:`1px solid ${COLORS.sandMid}` }}>
      <span style={{ flex:1, fontSize:"0.82rem", color:COLORS.ink }}>{label}</span>
      <div style={{ flex:2, height:6, background:COLORS.sandMid, borderRadius:99, overflow:"hidden", margin:"0 0.65rem" }}>
        <div className="stat-bar-fill" style={{ width:`${val*100}%`, background:color, animationDelay:`${delay}s` }} />
      </div>
      <span style={{ fontSize:"0.78rem", color:COLORS.inkSoft, fontWeight:500, minWidth:32, textAlign:"right" }}>{val}</span>
    </div>
  );
}

function Panel({ children, style = {}, delay = 0 }) {
  return (
    <div className="panel" style={{ animationDelay:`${delay}s`, ...style }}>
      {children}
    </div>
  );
}

function StatCard({ label, value, delta, delay = 0 }) {
  return (
    <Panel delay={delay}>
      <div className="panel-title">{label}</div>
      <div style={{ fontFamily:"'DM Serif Display',serif", fontSize:"2rem", color:COLORS.ink, lineHeight:1 }}>{value}</div>
      <div style={{ fontSize:"0.75rem", color:COLORS.sage, marginTop:"0.3rem", fontWeight:500 }}>{delta}</div>
    </Panel>
  );
}

// ── SPOTIFY LINE SVG ──
function BarChart({ values, labels, colors: barColors }) {
  const max = Math.max(...values);
  return (
    <div style={{ display:"flex", gap:4, alignItems:"flex-end", height:80 }}>
      {values.map((v, i) => (
        <div key={i} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:4, height:"100%", justifyContent:"flex-end" }}>
          <div
            className="v-bar"
            style={{
              width:"100%",
              background: barColors ? barColors[i] : COLORS.sage,
              height: `${(v / max) * 72}px`,
              animationDelay:`${i * 0.08}s`
            }}
          />
          <span style={{ fontSize:"0.6rem", color:COLORS.inkSoft }}>{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

// ── LINE CHART SVG ──
function LineChart({ data24, data23 }) {
  const W = 400, H = 130, pl = 32, pr = 8, pt = 8, pb = 22;
  const max = 130;
  const iw = W - pl - pr, ih = H - pt - pb;
  const toD = data => data.map((v, i) =>
    `${i === 0 ? "M" : "L"} ${pl + (i / (data.length - 1)) * iw} ${pt + ih - (v / max) * ih}`
  ).join(" ");
  const months = ["J","F","M","A","M","J","J","A","S","O","N","D"];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width:"100%", display:"block" }}>
      {[0.25,0.5,0.75,1].map(t => (
        <line key={t} x1={pl} x2={W-pr} y1={pt+ih*(1-t)} y2={pt+ih*(1-t)}
          stroke={COLORS.sandDark} strokeWidth="1" />
      ))}
      {months.map((m,i) => (
        <text key={i} x={pl+(i/11)*iw} y={H-5} fontSize="8" fill={COLORS.inkSoft} textAnchor="middle" fontFamily="DM Sans">{m}</text>
      ))}
      <path d={toD(data23)} fill="none" stroke={COLORS.sandDark} strokeWidth="1.8" strokeDasharray="4 3" strokeLinecap="round"
        style={{ strokeDashoffset:600, animation:"drawDash 1.4s 0.2s ease forwards" }} />
      <path d={toD(data24)} fill="none" stroke={COLORS.bark} strokeWidth="2" strokeLinecap="round"
        style={{ strokeDashoffset:600, animation:"drawDash 1.2s 0.1s ease forwards" }} />
    </svg>
  );
}

// ── SCATTER ──
function Scatter({ points }) {
  const W = 320, H = 160, pad = 24;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width:"100%", display:"block" }}>
      {[0.25,0.5,0.75].map(t => (
        <line key={t} x1={pad} x2={W-pad} y1={H-pad-(t*(H-pad*2))} y2={H-pad-(t*(H-pad*2))}
          stroke={COLORS.sandDark} strokeWidth="1" />
      ))}
      {points.map((p, i) => (
        <circle key={i} cx={pad+p.x*(W-pad*2)} cy={H-pad-p.y*(H-pad*2)}
          r={p.r} fill={p.color} opacity="0"
          style={{ animation:`popIn 0.3s ${i*0.012}s ease forwards` }} />
      ))}
      <text x={W-pad} y={H-5} fontSize="9" fill={COLORS.inkSoft} fontFamily="DM Sans">Energy →</text>
      <text x={4} y={pad} fontSize="9" fill={COLORS.inkSoft} fontFamily="DM Sans">Valence ↑</text>
    </svg>
  );
}

// ── DONUT ──
function Donut({ data }) {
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
    <div style={{ display:"flex", alignItems:"center", gap:"1.25rem" }}>
      <svg viewBox="0 0 112 112" width="110" height="110" style={{ flexShrink:0 }}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={COLORS.sandMid} strokeWidth="17" />
        {segs.map((s) => {
          const rot = (s.offset / circ) * 360 - 90;
          return (
            <circle key={s.idx} cx={cx} cy={cy} r={r} fill="none"
              stroke={s.color} strokeWidth="17"
              strokeDasharray={`${s.dash} ${circ - s.dash}`}
              strokeDashoffset={circ * 0.25}
              transform={`rotate(${rot} ${cx} ${cy})`}
              style={{ opacity:0, animation:`popIn 0.5s ${s.idx*0.1}s ease forwards` }}
            />
          );
        })}
      </svg>
      <div style={{ display:"flex", flexDirection:"column", gap:"0.45rem" }}>
        {data.map((d, i) => (
          <div key={i} style={{ display:"flex", alignItems:"center", gap:"0.45rem" }}>
            <div style={{ width:8, height:8, borderRadius:"50%", background:d.color, flexShrink:0 }} />
            <span style={{ fontSize:"0.75rem", color:COLORS.inkSoft }}>{d.label}</span>
            <span style={{ fontSize:"0.75rem", fontWeight:500, color:COLORS.ink, marginLeft:"0.2rem" }}>{d.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── CALENDAR HEATMAP ──
function CalHeatmap() {
  const cols = 84, rows = 7, cw = 7, ch = 7, gap = 2;
  const shades = [COLORS.sandMid, "#B8D8C2", COLORS.sage, "#3D8055", "#2A6040"];
  const cells = [];
  const seed = 42;
  let s = seed;
  const rand = () => { s = (s * 1664525 + 1013904223) & 0xffffffff; return (s >>> 0) / 0xffffffff; };
  for (let c = 0; c < cols; c++)
    for (let rr = 0; rr < rows; rr++)
      cells.push({ c, r:rr, v: Math.floor(Math.pow(rand(), 1.8) * 5) });
  const W = cols*(cw+gap)+10, H = rows*(ch+gap)+16;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width:"100%", display:"block" }}>
      {cells.map((cell, i) => (
        <rect key={i}
          x={cell.c*(cw+gap)+5} y={cell.r*(ch+gap)+5}
          width={cw} height={ch} rx="2"
          fill={shades[cell.v]}
          style={{ opacity:0, animation:`popIn 0.2s ${i*0.001}s ease forwards` }}
        />
      ))}
    </svg>
  );
}

// ── PAGES ──

function HomePage({ onNav }) {
  return (
    <div style={{ minHeight:"calc(100vh - 56px)", display:"flex", flexDirection:"column",
      alignItems:"center", justifyContent:"center", padding:"2rem 1.25rem", textAlign:"center" }}>
      <div className="fade-up" style={{ fontSize:"0.68rem", fontWeight:500, letterSpacing:"0.18em",
        textTransform:"uppercase", color:COLORS.bark, marginBottom:"1rem", animationDelay:"0.1s" }}>
        Your data, beautifully understood
      </div>
      <h1 className="fade-up" style={{ fontFamily:"'DM Serif Display',serif", fontSize:"clamp(2.4rem,8vw,4rem)",
        lineHeight:1.08, color:COLORS.ink, marginBottom:"1rem", animationDelay:"0.2s" }}>
        Insights that<br /><em style={{ fontStyle:"italic", color:COLORS.bark }}>feel</em> right.
      </h1>
      <p className="fade-up" style={{ fontSize:"0.9rem", color:COLORS.inkSoft, maxWidth:360,
        lineHeight:1.65, marginBottom:"2rem", animationDelay:"0.32s" }}>
        Upload CSV files or connect Spotify to see your data come alive — calm, clear, and conversational.
      </p>
      <div className="fade-up" style={{ display:"flex", flexDirection:"column", gap:"0.75rem",
        width:"100%", maxWidth:320, animationDelay:"0.44s" }}>
        {[
          { icon:"♪", label:"Music / Spotify", sub:"Listening history & moods", page:"spotify" },
          { icon:"▦", label:"CSV / Spreadsheet", sub:"Sales, surveys, logs…", page:"csv" },
          { icon:"✦", label:"Combined View", sub:"Cross-source patterns", page:"overview" },
        ].map((c, i) => (
          <div key={i} className="hero-card" style={{ animationDelay:`${0.5+i*0.08}s`, textAlign:"left",
            display:"flex", alignItems:"center", gap:"0.9rem" }}
            onClick={() => onNav(c.page)}>
            <div style={{ width:40, height:40, borderRadius:10, background:COLORS.sandMid,
              display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.2rem", flexShrink:0 }}>
              {c.icon}
            </div>
            <div>
              <div style={{ fontSize:"0.88rem", fontWeight:500, color:COLORS.ink }}>{c.label}</div>
              <div style={{ fontSize:"0.75rem", color:COLORS.inkSoft, marginTop:2 }}>{c.sub}</div>
            </div>
            <div style={{ marginLeft:"auto", color:COLORS.inkSoft, fontSize:"0.85rem" }}>›</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SpotifyPage() {
  const hours = useCountUp(1247, true, "", "h");
  const artists = useCountUp(342, true);

  const tracks = [
    { name:"Blinding Lights", artist:"The Weeknd", plays:284, bg:COLORS.roseLight, emoji:"🌙" },
    { name:"As It Was", artist:"Harry Styles", plays:241, bg:COLORS.amberLight, emoji:"☀️" },
    { name:"Flowers", artist:"Miley Cyrus", plays:198, bg:COLORS.sageLight, emoji:"🌿" },
    { name:"Anti-Hero", artist:"Taylor Swift", plays:187, bg:COLORS.plumLight, emoji:"✨" },
    { name:"Calm Down", artist:"Rema", plays:164, bg:COLORS.amberLight, emoji:"🌊" },
  ];

  const genres = [
    { label:"Pop", pct:38, color:COLORS.rose },
    { label:"Electronic", pct:22, color:COLORS.amber },
    { label:"R&B", pct:18, color:COLORS.sage },
    { label:"Hip-Hop", pct:14, color:COLORS.plum },
    { label:"Indie", pct:8, color:COLORS.bark },
  ];

  const moods = [
    { label:"Energetic", bg:COLORS.amberLight, color:COLORS.amber },
    { label:"Happy", bg:COLORS.roseLight, color:COLORS.rose },
    { label:"Chill", bg:COLORS.sageLight, color:COLORS.sage },
    { label:"Melancholic", bg:COLORS.plumLight, color:COLORS.plum },
    { label:"Focus", bg:COLORS.sandMid, color:COLORS.bark },
  ];

  const features = [
    { name:"Danceability", val:0.72, color:COLORS.rose },
    { name:"Energy", val:0.68, color:COLORS.amber },
    { name:"Acousticness", val:0.31, color:COLORS.sage },
    { name:"Valence", val:0.58, color:COLORS.plum },
    { name:"Instrumentalness", val:0.12, color:COLORS.bark },
  ];

  const scatter = Array.from({ length: 70 }, (_, i) => {
    const s = i * 2654435761 & 0xffffffff;
    const x = ((s >>> 0) % 900) / 1000 + 0.05;
    const y = ((s * 1234567 >>> 0) % 900) / 1000 + 0.05;
    const cols = [COLORS.rose, COLORS.amber, COLORS.sage];
    return { x, y, r: 4 + (i % 3), color: cols[i % 3] };
  });

  return (
    <div style={{ padding:"1rem", display:"flex", flexDirection:"column", gap:"1rem" }} className="page-enter">
      <div style={{ animationDelay:"0.05s" }} className="fade-up">
        <div style={{ fontSize:"0.65rem", fontWeight:500, letterSpacing:"0.14em", textTransform:"uppercase", color:COLORS.bark }}>Music Intelligence</div>
        <h1 style={{ fontFamily:"'DM Serif Display',serif", fontSize:"1.75rem", color:COLORS.ink, fontWeight:400 }}>
          Your Listening <em style={{ fontStyle:"italic", color:COLORS.bark }}>Universe</em>
        </h1>
        <p style={{ fontSize:"0.8rem", color:COLORS.inkSoft, marginTop:4 }}>Jan–May 2025 · 1,247 hours · 3,891 tracks</p>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"0.75rem" }}>
        <StatCard label="Hours" value={hours} delta="↑ 18%" delay={0.1} />
        <StatCard label="Artists" value={artists} delta="↑ 24 new" delay={0.15} />
        <StatCard label="Energy" value="0.68" delta="Medium-high" delay={0.2} />
      </div>

      <Panel delay={0.25}>
        <div className="panel-title">Top Tracks</div>
        {tracks.map((t, i) => (
          <div key={i} className="song-row" style={{ animationDelay:`${0.3+i*0.07}s` }}>
            <span style={{ fontSize:"0.65rem", color:COLORS.inkSoft, width:16, textAlign:"right", fontWeight:500 }}>{i+1}</span>
            <div style={{ width:34, height:34, borderRadius:8, background:t.bg, display:"flex",
              alignItems:"center", justifyContent:"center", fontSize:"1rem", flexShrink:0 }}>{t.emoji}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:"0.82rem", fontWeight:500, color:COLORS.ink }}>{t.name}</div>
              <div style={{ fontSize:"0.72rem", color:COLORS.inkSoft, marginTop:1 }}>{t.artist}</div>
            </div>
            <span style={{ fontSize:"0.75rem", color:COLORS.inkSoft, fontWeight:500 }}>{t.plays}</span>
          </div>
        ))}
      </Panel>

      <Panel delay={0.35}>
        <div className="panel-title">Genre Breakdown</div>
        <Donut data={genres} />
      </Panel>

      <Panel delay={0.4}>
        <div className="panel-title">Listening by Month</div>
        <BarChart
          values={[180, 220, 260, 310, 277]}
          labels={["Jan","Feb","Mar","Apr","May"]}
          colors={[COLORS.sage, COLORS.sage, COLORS.sage, COLORS.bark, COLORS.sage]}
        />
        <div style={{ display:"flex", flexWrap:"wrap", gap:"0.4rem", marginTop:"0.9rem" }}>
          {moods.map((m, i) => (
            <span key={i} className="mood-tag"
              style={{ background:m.bg, color:m.color, borderColor:m.color }}>
              {m.label}
            </span>
          ))}
        </div>
      </Panel>

      <Panel delay={0.45}>
        <div className="panel-title">Audio Features</div>
        {features.map((f, i) => (
          <StatBar key={i} label={f.name} val={f.val} color={f.color} delay={0.5 + i*0.07} />
        ))}
      </Panel>

      <Panel delay={0.55}>
        <div className="panel-title">Energy × Valence — Track Landscape</div>
        <Scatter points={scatter} />
      </Panel>
    </div>
  );
}

function CsvPage() {
  const revenue = useCountUp(842150, true, "$");
  const orders = useCountUp(9413, true);

  const cats = [
    { name:"Electronics", val:38, color:COLORS.bark },
    { name:"Apparel", val:26, color:COLORS.sage },
    { name:"Home & Garden", val:19, color:COLORS.rose },
    { name:"Sports", val:11, color:COLORS.amber },
    { name:"Books", val:6, color:COLORS.plum },
  ];

  const regions = [
    { name:"North America", val:42, color:COLORS.bark },
    { name:"Europe", val:31, color:COLORS.sage },
    { name:"Asia Pacific", val:18, color:COLORS.rose },
    { name:"Latam", val:9, color:COLORS.amber },
  ];

  const tableRows = [
    ["May 2024","$118,420","841","$141","N. America","active"],
    ["Apr 2024","$112,100","798","$140","Europe","active"],
    ["Mar 2024","$103,550","752","$138","Asia Pacific","active"],
    ["Feb 2024","$95,820","702","$136","N. America","review"],
    ["Jan 2024","$88,440","651","$136","Europe","active"],
  ];

  return (
    <div style={{ padding:"1rem", display:"flex", flexDirection:"column", gap:"1rem" }} className="page-enter">
      <div className="fade-up" style={{ animationDelay:"0.05s" }}>
        <div style={{ fontSize:"0.65rem", fontWeight:500, letterSpacing:"0.14em", textTransform:"uppercase", color:COLORS.bark }}>Data Analysis</div>
        <h1 style={{ fontFamily:"'DM Serif Display',serif", fontSize:"1.75rem", color:COLORS.ink, fontWeight:400 }}>
          Sales <em style={{ fontStyle:"italic", color:COLORS.bark }}>Overview</em>
        </h1>
        <p style={{ fontSize:"0.8rem", color:COLORS.inkSoft, marginTop:4 }}>monthly_sales_2024.csv · 248 rows · 9 columns</p>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0.75rem" }}>
        <StatCard label="Total Revenue" value={revenue} delta="↑ 12.4% YoY" delay={0.1} />
        <StatCard label="Total Orders" value={orders} delta="↑ 841 this month" delay={0.15} />
        <StatCard label="Avg. Order" value="$284" delta="↓ 2.1% QoQ" delay={0.2} />
        <StatCard label="Conversion" value="3.8%" delta="Stable" delay={0.25} />
      </div>

      <Panel delay={0.3}>
        <div className="panel-title">Revenue Trend — 2024 vs 2023</div>
        <LineChart
          data24={[52,68,74,61,88,92,78,95,103,88,112,118]}
          data23={[44,55,61,58,72,80,68,82,88,76,94,102]}
        />
        <div style={{ display:"flex", gap:"1rem", marginTop:"0.5rem" }}>
          <div style={{ display:"flex", alignItems:"center", gap:"0.35rem" }}>
            <div style={{ width:14, height:2, background:COLORS.bark, borderRadius:2 }} />
            <span style={{ fontSize:"0.68rem", color:COLORS.inkSoft }}>2024</span>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:"0.35rem" }}>
            <div style={{ width:14, height:2, background:COLORS.sandDark, borderRadius:2, borderTop:`1px dashed ${COLORS.sandDark}` }} />
            <span style={{ fontSize:"0.68rem", color:COLORS.inkSoft }}>2023</span>
          </div>
        </div>
      </Panel>

      <Panel delay={0.38}>
        <div className="panel-title">Top Categories</div>
        {cats.map((c, i) => (
          <StatBar key={i} label={c.name} val={c.val / 100} color={c.color} delay={0.4 + i*0.07} />
        ))}
      </Panel>

      <Panel delay={0.48}>
        <div className="panel-title">Region Performance</div>
        {regions.map((r, i) => (
          <div key={i} style={{ display:"flex", alignItems:"center", padding:"0.5rem 0",
            borderBottom: i < regions.length-1 ? `1px solid ${COLORS.sandMid}` : "none" }}>
            <span style={{ width:110, fontSize:"0.8rem", color:COLORS.ink, flexShrink:0 }}>{r.name}</span>
            <div style={{ flex:1, height:8, background:COLORS.sandMid, borderRadius:99, overflow:"hidden", margin:"0 0.65rem" }}>
              <div className="stat-bar-fill" style={{ width:`${r.val}%`, background:r.color, animationDelay:`${0.5+i*0.08}s` }} />
            </div>
            <span style={{ fontSize:"0.78rem", color:COLORS.inkSoft, fontWeight:500, minWidth:30, textAlign:"right" }}>{r.val}%</span>
          </div>
        ))}
      </Panel>

      <Panel delay={0.56}>
        <div className="upload-zone">
          <div style={{ fontSize:"1.75rem", marginBottom:"0.5rem" }}>📂</div>
          <div style={{ fontSize:"0.85rem", color:COLORS.ink, fontWeight:500 }}>Drop your CSV here</div>
          <div style={{ fontSize:"0.75rem", color:COLORS.inkSoft, marginTop:4 }}>or tap to browse · .csv .xlsx .tsv</div>
        </div>
      </Panel>

      <Panel delay={0.62}>
        <div className="panel-title" style={{ marginBottom:"0.75rem" }}>Data Preview</div>
        <div style={{ overflowX:"auto" }}>
          <table>
            <thead>
              <tr>{["Month","Revenue","Orders","AOV","Region","Status"].map(h => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {tableRows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j}>
                      {j === 5
                        ? <span className="badge" style={{
                            background: cell === "active" ? COLORS.sageLight : COLORS.amberLight,
                            color: cell === "active" ? COLORS.sage : COLORS.amber
                          }}>{cell}</span>
                        : cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

function OverviewPage() {
  const insights = [
    { icon:"♪", text:"You listen most during peak work hours (2–5pm)", tag:"Music", bg:COLORS.roseLight, color:COLORS.rose },
    { icon:"↑", text:"May revenue exceeds your 90-day rolling average", tag:"Sales", bg:COLORS.sageLight, color:COLORS.sage },
    { icon:"◑", text:"Late-night listening correlates with low-energy tracks", tag:"Pattern", bg:COLORS.plumLight, color:COLORS.plum },
    { icon:"✦", text:"Tuesday is your highest activity day across all sources", tag:"Combined", bg:COLORS.amberLight, color:COLORS.amber },
  ];

  const sources = [
    { name:"Spotify Streams", val:67, color:COLORS.sage },
    { name:"CSV Sales Data", val:89, color:COLORS.bark },
    { name:"Activity Logs", val:45, color:COLORS.amber },
  ];

  return (
    <div style={{ padding:"1rem", display:"flex", flexDirection:"column", gap:"1rem" }} className="page-enter">
      <div className="fade-up" style={{ animationDelay:"0.05s" }}>
        <div style={{ fontSize:"0.65rem", fontWeight:500, letterSpacing:"0.14em", textTransform:"uppercase", color:COLORS.bark }}>Combined Intelligence</div>
        <h1 style={{ fontFamily:"'DM Serif Display',serif", fontSize:"1.75rem", color:COLORS.ink, fontWeight:400 }}>
          Your <em style={{ fontStyle:"italic", color:COLORS.bark }}>Patterns</em>
        </h1>
        <p style={{ fontSize:"0.8rem", color:COLORS.inkSoft, marginTop:4 }}>Across all connected data sources</p>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"0.75rem" }}>
        <StatCard label="Sources" value="2" delta="CSV + Spotify" delay={0.1} />
        <StatCard label="Records" value="5.1k" delta="All sources" delay={0.15} />
        <StatCard label="Insights" value="14" delta="3 new this week" delay={0.2} />
      </div>

      <Panel delay={0.28}>
        <div className="panel-title">Insight Feed</div>
        {insights.map((ins, i) => (
          <div key={i} className="insight-item" style={{ animationDelay:`${0.32+i*0.07}s` }}>
            <div style={{ width:30, height:30, borderRadius:8, background:ins.bg,
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:"0.9rem", flexShrink:0, color:ins.color, fontWeight:700 }}>
              {ins.icon}
            </div>
            <div>
              <div style={{ fontSize:"0.8rem", color:COLORS.ink, lineHeight:1.45 }}>{ins.text}</div>
              <span style={{ fontSize:"0.65rem", fontWeight:500, letterSpacing:"0.08em",
                textTransform:"uppercase", color:COLORS.inkSoft }}>{ins.tag}</span>
            </div>
          </div>
        ))}
      </Panel>

      <Panel delay={0.45}>
        <div className="panel-title">Activity Heatmap — Last 12 Weeks</div>
        <CalHeatmap />
        <div style={{ display:"flex", alignItems:"center", gap:"0.4rem", marginTop:"0.5rem" }}>
          <span style={{ fontSize:"0.65rem", color:COLORS.inkSoft }}>Less</span>
          {[COLORS.sandMid,"#B8D8C2",COLORS.sage,"#3D8055","#2A6040"].map((c,i) => (
            <div key={i} style={{ width:10, height:10, borderRadius:2, background:c }} />
          ))}
          <span style={{ fontSize:"0.65rem", color:COLORS.inkSoft }}>More</span>
        </div>
      </Panel>

      <Panel delay={0.52}>
        <div className="panel-title">Source Completeness</div>
        {sources.map((s, i) => (
          <StatBar key={i} label={s.name} val={s.val / 100} color={s.color} delay={0.55 + i*0.07} />
        ))}
      </Panel>

      <Panel delay={0.62}>
        <div className="panel-title">Weekly Rhythm</div>
        <BarChart
          values={[62,88,75,91,84,45,38]}
          labels={["M","T","W","T","F","S","S"]}
          colors={["#D4C9B5",COLORS.bark,"#D4C9B5",COLORS.bark,"#D4C9B5","#D4C9B5","#D4C9B5"]}
        />
      </Panel>
    </div>
  );
}

// ── MAIN APP ──
export default function App() {
  const [page, setPage] = useState("home");

  const tabs = [
    { id:"home",     icon:"⌂", label:"Home" },
    { id:"spotify",  icon:"♪", label:"Music" },
    { id:"csv",      icon:"▦", label:"Data" },
    { id:"overview", icon:"✦", label:"Overview" },
  ];

  const pages = {
    home:     <HomePage onNav={setPage} />,
    spotify:  <SpotifyPage key={page} />,
    csv:      <CsvPage key={page} />,
    overview: <OverviewPage key={page} />,
  };

  return (
    <>
      <style>{css}</style>

      {/* Top bar */}
      <nav style={{ position:"fixed", top:0, left:0, right:0, zIndex:100, height:52,
        display:"flex", alignItems:"center", padding:"0 1.25rem",
        background:"rgba(245,240,232,0.92)", backdropFilter:"blur(12px)",
        borderBottom:`1px solid ${COLORS.sandDark}` }}>
        <span style={{ fontFamily:"'DM Serif Display',serif", fontSize:"1.1rem", color:COLORS.ink }}>
          lumina<span style={{ color:COLORS.bark, fontStyle:"italic" }}>.</span>
        </span>
      </nav>

      {/* Page content */}
      <div style={{ paddingTop:52, paddingBottom:64, minHeight:"100vh", background:COLORS.sand }}>
        {pages[page]}
      </div>

      {/* Bottom nav */}
      <div className="bottom-nav">
        {tabs.map(t => (
          <button key={t.id} className={`btab${page === t.id ? " active" : ""}`} onClick={() => setPage(t.id)}>
            <span className="btab-icon">{t.icon}</span>
            <span>{t.label}</span>
            <div className="btab-dot" />
          </button>
        ))}
      </div>
    </>
  );
}
