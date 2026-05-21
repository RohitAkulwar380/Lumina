import { COLORS } from "../constants/theme";
import type { SessionInfo } from "../App";
import {
  MusicIcon,
  GridIcon,
  SparklesIcon,
  LockIcon,
  SettingsIcon,
  BulbIcon,
  ChevronRightIcon
} from "../components/ui/Icons";

interface HomePageProps {
  onNav: (page: string) => void;
  sessionInfo: SessionInfo | null;
  clearSession: () => void;
}

export function HomePage({ onNav, sessionInfo, clearSession }: HomePageProps) {
  const isMusicActive = sessionInfo?.active && (sessionInfo.fileType === "SPOTIFY_EXPORT" || sessionInfo.fileType === "LISTENING_CSV");
  const isDataActive = sessionInfo?.active; // Since CSV/Generic data page accepts any file

  const cards = [
    {
      icon: <MusicIcon style={{ width: 20, height: 20 }} />,
      label: "Music Intelligence",
      sub: "Listening history & audio profiles",
      page: "spotify",
      isActive: isMusicActive,
      fileName: isMusicActive ? sessionInfo?.fileName : null,
      color: COLORS.rose,
      lightColor: COLORS.roseLight
    },
    {
      icon: <GridIcon style={{ width: 20, height: 20 }} />,
      label: "CSV & Spreadsheet",
      sub: "Auto-charted sheets, sales, logs",
      page: "csv",
      isActive: isDataActive,
      fileName: isDataActive ? sessionInfo?.fileName : null,
      color: COLORS.sage,
      lightColor: COLORS.sageLight
    },
    {
      icon: <SparklesIcon style={{ width: 20, height: 20 }} />,
      label: "Combined View",
      sub: "Cross-file patterns & rhythms",
      page: "overview",
      isActive: sessionInfo?.active || false,
      fileName: null,
      disabled: !sessionInfo?.active,
      color: COLORS.amber,
      lightColor: COLORS.amberLight
    },
  ];

  return (
    <div style={{ minHeight: "calc(100vh - 120px)", display: "flex", flexDirection: "column", padding: "1.5rem 0" }} className="page-enter">

      {/* Grid: Hero and Preview */}
      <div className="home-grid">

        {/* Left Side: Editorial Hero & Upload Entry */}
        <div style={{ textAlign: "left", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div className="fade-up" style={{
            fontSize: "0.7rem", fontWeight: 600, letterSpacing: "0.22em",
            textTransform: "uppercase", color: COLORS.bark, marginBottom: "1.25rem", animationDelay: "0.05s"
          }}>
            ✦ Your data, beautifully understood
          </div>

          <h1 className="fade-up" style={{
            fontFamily: "'DM Serif Display', serif", fontSize: "clamp(2.5rem, 6vw, 4.2rem)",
            lineHeight: 1.05, color: COLORS.ink, marginBottom: "1.5rem", fontWeight: 400, animationDelay: "0.12s"
          }}>
            Insights that<br /><span style={{ fontStyle: "italic", color: COLORS.bark }}>feel</span> right.
          </h1>

          <p className="fade-up" style={{
            fontSize: "0.95rem", color: COLORS.inkSoft, maxWidth: 460,
            lineHeight: 1.7, marginBottom: "2.5rem", animationDelay: "0.22s"
          }}>
            Lumina is a privacy-first personal data intelligence platform. Upload listening history or raw spreadsheets to see your patterns come alive in elegant, customized charts.
          </p>

          {/* Main Action Cards */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem", width: "100%", maxWidth: "440px" }}>
            {cards.map((c, i) => (
              <div
                key={i}
                className={`hero-card ${c.disabled ? "disabled" : ""}`}
                style={{
                  animationDelay: `${0.3 + i * 0.08}s`,
                  display: "flex",
                  alignItems: "center",
                  gap: "1.1rem",
                  border: c.isActive ? `1px solid ${c.color}` : `1px solid ${COLORS.sandDark}`,
                  background: c.isActive ? COLORS.cream : "rgba(253, 250, 245, 0.6)",
                }}
                onClick={() => !c.disabled && onNav(c.page)}
              >
                <div style={{
                  width: 44, height: 44, borderRadius: 12,
                  background: c.isActive ? c.lightColor : COLORS.sandMid,
                  color: c.isActive ? c.color : COLORS.ink,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "1.3rem", flexShrink: 0, transition: "all 0.3s ease"
                }} className="icon-container">
                  {c.icon}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span style={{ fontSize: "0.92rem", fontWeight: 600, color: COLORS.ink }}>{c.label}</span>
                    {c.isActive && (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                        <span className="pulse-dot" />
                        <span style={{ fontSize: "0.68rem", color: COLORS.sage, fontWeight: 500 }}>Active</span>
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: "0.75rem", color: COLORS.inkSoft, marginTop: 3, textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}>
                    {c.fileName ? (
                      <span style={{ fontFamily: "monospace", background: COLORS.sandMid, padding: "2px 6px", borderRadius: 4, fontSize: "0.7rem", color: COLORS.bark }}>
                        {c.fileName}
                      </span>
                    ) : (
                      c.sub
                    )}
                  </div>
                </div>

                <div className="hero-card-arrow" style={{
                  color: c.isActive ? c.color : COLORS.inkSoft,
                  transform: "translateX(0px)",
                  transition: "transform 0.2s",
                  display: "flex",
                  alignItems: "center"
                }}>
                  {c.disabled ? <LockIcon style={{ width: 14, height: 14 }} /> : <ChevronRightIcon style={{ width: 18, height: 18 }} />}
                </div>
              </div>
            ))}
          </div>

          {/* Reset Session Option */}
          {sessionInfo?.active && (
            <div className="fade-up" style={{ animationDelay: "0.58s", marginTop: "1.25rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span style={{ fontSize: "0.78rem", color: COLORS.inkSoft }}>Need to start fresh?</span>
              <button
                onClick={clearSession}
                style={{
                  background: "transparent", border: "none", color: COLORS.rose,
                  fontSize: "0.78rem", fontWeight: 600, cursor: "pointer", textDecoration: "underline",
                  padding: "2px 6px", borderRadius: 4, transition: "background 0.2s"
                }}
                onMouseOver={(e) => e.currentTarget.style.background = COLORS.roseLight}
                onMouseOut={(e) => e.currentTarget.style.background = "transparent"}
              >
                Clear uploaded data
              </button>
            </div>
          )}
        </div>

        {/* Right Side: Animated Mock Dashboard Preview */}
        <div className="fade-up" style={{ animationDelay: "0.3s", display: "flex", justifyContent: "center" }}>
          <div className="dashboard-mockup">

            {/* Mock Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `1px solid ${COLORS.sandDark}`, paddingBottom: "0.75rem" }}>
              <div style={{ display: "flex", gap: "4px" }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: COLORS.rose }} />
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: COLORS.amber }} />
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: COLORS.sage }} />
              </div>
              <span style={{ fontSize: "0.6rem", fontWeight: 600, letterSpacing: "1px", color: COLORS.inkSoft, textTransform: "uppercase" }}>
                LUMINA_INSIGHTS.DAT
              </span>
            </div>

            {/* Mock Mini Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem" }}>
              <div style={{ background: COLORS.cream, border: `1px solid ${COLORS.sandDark}`, borderRadius: 8, padding: "0.5rem 0.65rem", textAlign: "left" }}>
                <div style={{ fontSize: "0.55rem", textTransform: "uppercase", color: COLORS.inkSoft, letterSpacing: "0.5px" }}>Plays Analyzed</div>
                <div style={{ fontSize: "1rem", fontWeight: 600, color: COLORS.ink, marginTop: 2 }}>14,248</div>
              </div>
              <div style={{ background: COLORS.cream, border: `1px solid ${COLORS.sandDark}`, borderRadius: 8, padding: "0.5rem 0.65rem", textAlign: "left" }}>
                <div style={{ fontSize: "0.55rem", textTransform: "uppercase", color: COLORS.inkSoft, letterSpacing: "0.5px" }}>Top Genre</div>
                <div style={{ fontSize: "1rem", fontWeight: 600, color: COLORS.bark, marginTop: 2 }}>Ambient Indie</div>
              </div>
            </div>

            {/* Mock SVG Line Chart */}
            <div style={{ background: COLORS.cream, border: `1px solid ${COLORS.sandDark}`, borderRadius: 10, padding: "0.75rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "0.6rem", fontWeight: 600, color: COLORS.inkSoft, textTransform: "uppercase" }}>Listening Rhythm</span>
                <span style={{ fontSize: "0.55rem", color: COLORS.sage, fontWeight: 600 }}>+12% Activity</span>
              </div>

              {/* Miniature SVG Waveform */}
              <div style={{ height: "68px", width: "100%", position: "relative" }}>
                <svg
                  viewBox="0 0 400 120"
                  style={{ width: "100%", height: "100%" }}
                  shapeRendering="geometricPrecision"
                >
                  {/* Drop Shadow Filters */}
                  <filter id="svg-shadow" x="-10%" y="-10%" width="120%" height="130%">
                    <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor={COLORS.bark} floodOpacity="0.12" />
                  </filter>

                  {/* Grid Lines */}
                  <line x1="0" y1="60" x2="400" y2="60" stroke={COLORS.sandMid} strokeWidth="0.75" strokeDasharray="3 3" />
                  <line x1="0" y1="25" x2="400" y2="25" stroke={COLORS.sandMid} strokeWidth="0.75" strokeDasharray="3 3" />
                  <line x1="0" y1="95" x2="400" y2="95" stroke={COLORS.sandMid} strokeWidth="0.75" strokeDasharray="3 3" />

                  {/* Glowing Area under path */}
                  <path
                    d="M 0 120 L 0 75 C 50 25, 100 25, 150 75 C 200 125, 250 125, 300 65 C 330 35, 370 35, 400 45 L 400 120 Z"
                    fill="url(#glow-gradient)"
                    opacity="0.15"
                  />

                  {/* Wavy Line */}
                  <path
                    d="M 0 75 C 50 25, 100 25, 150 75 C 200 125, 250 125, 300 65 C 330 35, 370 35, 400 45"
                    fill="none"
                    stroke={COLORS.bark}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    filter="url(#svg-shadow)"
                    strokeDasharray="600"
                    strokeDashoffset="0"
                    style={{
                      animation: "drawDash 4s ease-in-out infinite alternate"
                    }}
                  />

                  {/* Pulsing Highlight Dot */}
                  <circle cx="300" cy="65" r="4.5" fill={COLORS.rose} style={{ filter: "drop-shadow(0px 2px 4px rgba(0,0,0,0.15))" }} />

                  {/* Gradients */}
                  <defs>
                    <linearGradient id="glow-gradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={COLORS.bark} />
                      <stop offset="100%" stopColor={COLORS.sand} />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>

            {/* Mock SVG Bar Chart (Second Visual) */}
            <div style={{ background: COLORS.cream, border: `1px solid ${COLORS.sandDark}`, borderRadius: 10, padding: "0.75rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "0.6rem", fontWeight: 600, color: COLORS.inkSoft, textTransform: "uppercase" }}>Acoustic Profile</span>
                <span style={{ fontSize: "0.55rem", color: COLORS.rose, fontWeight: 600 }}>68% Analog</span>
              </div>

              <div style={{ height: "68px", width: "100%", position: "relative" }}>
                <svg
                  viewBox="0 0 400 120"
                  style={{ width: "100%", height: "100%" }}
                  shapeRendering="geometricPrecision"
                >
                  <filter id="svg-shadow-2" x="-10%" y="-10%" width="120%" height="130%">
                    <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor={COLORS.rose} floodOpacity="0.08" />
                  </filter>

                  {/* Grid Lines */}
                  <line x1="0" y1="60" x2="400" y2="60" stroke={COLORS.sandMid} strokeWidth="0.75" strokeDasharray="3 3" />
                  <line x1="0" y1="25" x2="400" y2="25" stroke={COLORS.sandMid} strokeWidth="0.75" strokeDasharray="3 3" />
                  <line x1="0" y1="95" x2="400" y2="95" stroke={COLORS.sandMid} strokeWidth="0.75" strokeDasharray="3 3" />

                  {/* Bar elements */}
                  <rect x="25" y="45" width="22" height="75" rx="6" fill={COLORS.sandMid} opacity="0.6" />
                  <rect x="75" y="25" width="22" height="95" rx="6" fill={COLORS.sage} opacity="0.8" />
                  <rect x="125" y="55" width="22" height="65" rx="6" fill={COLORS.sandMid} opacity="0.6" />
                  <rect x="175" y="15" width="22" height="105" rx="6" fill={COLORS.rose} opacity="0.8" style={{ filter: "url(#svg-shadow-2)" }} />
                  <rect x="225" y="35" width="22" height="85" rx="6" fill={COLORS.sandMid} opacity="0.6" />
                  <rect x="275" y="65" width="22" height="55" rx="6" fill={COLORS.sage} opacity="0.8" />
                  <rect x="325" y="40" width="22" height="80" rx="6" fill={COLORS.sandMid} opacity="0.6" />
                  <rect x="375" y="70" width="22" height="50" rx="6" fill={COLORS.amber} opacity="0.8" />
                </svg>
              </div>
            </div>

            {/* Mock SVG Stat Bars (Third Visual) */}
            <div style={{ background: COLORS.cream, border: `1px solid ${COLORS.sandDark}`, borderRadius: 10, padding: "0.75rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "0.6rem", fontWeight: 600, color: COLORS.inkSoft, textTransform: "uppercase" }}>Top Artists</span>
                <span style={{ fontSize: "0.55rem", color: COLORS.amber, fontWeight: 600 }}>This Month</span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                {[
                  { label: "Tame Impala", pct: 82, color: COLORS.bark },
                  { label: "Bonobo", pct: 61, color: COLORS.sage },
                  { label: "Four Tet", pct: 44, color: COLORS.rose },
                ].map((row, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <span style={{ fontSize: "0.52rem", color: COLORS.inkSoft, width: 48, flexShrink: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{row.label}</span>
                    <div style={{ flex: 1, height: 5, background: COLORS.sandMid, borderRadius: 99, overflow: "hidden" }}>
                      <div style={{ width: `${row.pct}%`, height: "100%", background: row.color, borderRadius: 99, opacity: 0.75 }} />
                    </div>
                    <span style={{ fontSize: "0.5rem", color: COLORS.inkSoft, width: 18, textAlign: "right" }}>{row.pct}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Mock Donut Chart Progress */}
            <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", background: COLORS.cream, border: `1px solid ${COLORS.sandDark}`, borderRadius: 10, padding: "0.75rem" }}>
              <div style={{ width: "40px", height: "40px", position: "relative", flexShrink: 0 }}>
                <svg viewBox="0 0 36 36" style={{ width: "100%", height: "100%" }}>
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke={COLORS.sandMid} strokeWidth="3" />
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke={COLORS.sage} strokeWidth="3.2"
                    strokeDasharray="60 40" strokeDashoffset="25" />
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke={COLORS.rose} strokeWidth="3.2"
                    strokeDasharray="25 75" strokeDashoffset="85" />
                </svg>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 3, flex: 1, textAlign: "left" }}>
                <div style={{ fontSize: "0.6rem", fontWeight: 600, color: COLORS.inkSoft, textTransform: "uppercase" }}>Energy Distribution</div>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: 2 }}>
                  <span style={{ fontSize: "0.55rem", color: COLORS.ink, display: "flex", alignItems: "center", gap: "3px" }}>
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: COLORS.sage }} /> Focus (60%)
                  </span>
                  <span style={{ fontSize: "0.55rem", color: COLORS.ink, display: "flex", alignItems: "center", gap: "3px" }}>
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: COLORS.rose }} /> Chill (25%)
                  </span>
                </div>
              </div>
            </div>

            {/* Mock Recent Track Row */}
            <div style={{ background: COLORS.cream, border: `1px solid ${COLORS.sandDark}`, borderRadius: 10, padding: "0.65rem 0.75rem", display: "flex", alignItems: "center", gap: "0.65rem" }}>
              {/* Mini equalizer bars */}
              <div style={{ display: "flex", alignItems: "flex-end", gap: "2px", height: 22, flexShrink: 0 }}>
                {[10, 18, 12, 22, 8, 16, 20, 10, 14, 22, 8, 16].map((h, i) => (
                  <div key={i} style={{
                    width: 2.5,
                    height: h,
                    borderRadius: 2,
                    background: i % 3 === 0 ? COLORS.rose : i % 3 === 1 ? COLORS.bark : COLORS.sandDark,
                    opacity: 0.7,
                  }} />
                ))}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: "0.62rem", fontWeight: 700, color: COLORS.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Lost in Yesterday</div>
                <div style={{ fontSize: "0.53rem", color: COLORS.inkSoft, marginTop: 1 }}>Tame Impala · 3:47</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 2, flexShrink: 0 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: COLORS.sage, display: "inline-block" }} />
                <span style={{ fontSize: "0.5rem", color: COLORS.sage, fontWeight: 600 }}>Now</span>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Section: Features & Principles */}
      <div className="features-section fade-up" style={{ animationDelay: "0.65s" }}>
        <div style={{ fontSize: "0.65rem", fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", color: COLORS.bark }}>
          Core Principles
        </div>
        <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: "1.75rem", color: COLORS.ink, fontWeight: 400, marginTop: "0.5rem" }}>
          Why Lumina is <em style={{ fontStyle: "italic", color: COLORS.bark }}>different</em>
        </h2>

        <div className="features-grid">
          <div className="feature-card">
            <div style={{ color: COLORS.bark }}><LockIcon style={{ width: 24, height: 24 }} /></div>
            <div style={{ fontSize: "0.92rem", fontWeight: 600, color: COLORS.ink }}>100% Private & Local</div>
            <p style={{ fontSize: "0.78rem", color: COLORS.inkSoft, lineHeight: 1.6 }}>
              Your files never leave your device. All classification and parsing are executed directly within your local session memory.
            </p>
          </div>

          <div className="feature-card">
            <div style={{ color: COLORS.bark }}><SettingsIcon style={{ width: 24, height: 24 }} /></div>
            <div style={{ fontSize: "0.92rem", fontWeight: 600, color: COLORS.ink }}>Zero Integrations Required</div>
            <p style={{ fontSize: "0.78rem", color: COLORS.inkSoft, lineHeight: 1.6 }}>
              No Spotify developer apps or logins. Skip Premium requirements completely by uploading your standard JSON/ZIP account exports.
            </p>
          </div>

          <div className="feature-card">
            <div style={{ color: COLORS.bark }}><BulbIcon style={{ width: 24, height: 24 }} /></div>
            <div style={{ fontSize: "0.92rem", fontWeight: 600, color: COLORS.ink }}>Interactive AI Assistant</div>
            <p style={{ fontSize: "0.78rem", color: COLORS.inkSoft, lineHeight: 1.6 }}>
              Engage with your spreadsheet or listening patterns through a conversational AI assistant. Uncover hidden correlations instantly.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
