import { useState, useEffect, type ReactNode } from "react";
import { COLORS } from "./constants/theme";
import { HomePage } from "./pages/HomePage";
import { SpotifyPage } from "./pages/SpotifyPage";
import { CsvPage } from "./pages/CsvPage";
import { OverviewPage } from "./pages/OverviewPage";
import "./index.css";

const API_BASE = "http://localhost:3000/api/v1";

export interface SessionInfo {
  active: boolean;
  fileName: string | null;
  fileType: 'SPOTIFY_EXPORT' | 'LISTENING_CSV' | null;
  schema: any | null;
}

export default function App() {
  const [page, setPage] = useState("home");
  const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check active session on mount
  useEffect(() => {
    const checkSession = async () => {
      const sessionId = localStorage.getItem("lumina_sessionId");
      if (!sessionId) {
        setIsLoading(false);
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/session/status?sessionId=${sessionId}`);
        const data = await res.json();
        if (data.active) {
          setSessionInfo({
            active: true,
            fileName: data.fileName,
            fileType: data.fileType,
            schema: data.schema,
          });
        } else {
          // Session expired on backend
          localStorage.removeItem("lumina_sessionId");
          setSessionInfo(null);
        }
      } catch (err) {
        console.error("Error validating session:", err);
      } finally {
        setIsLoading(false);
      }
    };

    checkSession();
  }, []);

  const handleUploadSuccess = (sessionId: string, fileName: string, fileType: any, schema: any) => {
    localStorage.setItem("lumina_sessionId", sessionId);
    setSessionInfo({
      active: true,
      fileName,
      fileType,
      schema,
    });
    
    // Auto-routing based on file classification
    if (fileType === "SPOTIFY_EXPORT") {
      setPage("spotify");
    } else {
      setPage("csv");
    }
  };

  const handleClearSession = async () => {
    const sessionId = localStorage.getItem("lumina_sessionId");
    if (sessionId) {
      try {
        await fetch(`${API_BASE}/session?sessionId=${sessionId}`, {
          method: "DELETE",
        });
      } catch (err) {
        console.error("Error deleting session on server:", err);
      }
    }
    localStorage.removeItem("lumina_sessionId");
    setSessionInfo(null);
    setPage("home");
  };

  const tabs = [
    { id: "home",     icon: "⌂", label: "Home" },
    { id: "spotify",  icon: "♪", label: "Music", disabled: false },
    { id: "csv",      icon: "▦", label: "Data", disabled: false },
    { id: "overview", icon: "✦", label: "Overview", disabled: !sessionInfo?.active },
  ];

  const pages: Record<string, ReactNode> = {
    home:     <HomePage onNav={setPage} sessionInfo={sessionInfo} clearSession={handleClearSession} />,
    spotify:  <SpotifyPage key={page} sessionInfo={sessionInfo} onUploadSuccess={handleUploadSuccess} clearSession={handleClearSession} />,
    csv:      <CsvPage key={page} sessionInfo={sessionInfo} onUploadSuccess={handleUploadSuccess} clearSession={handleClearSession} />,
    overview: <OverviewPage key={page} sessionInfo={sessionInfo} />,
  };

  if (isLoading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: COLORS.sand, color: COLORS.ink }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: "1rem", animation: "popIn 0.8s infinite alternate" }}>✦</div>
          <div style={{ fontFamily: "'DM Serif Display',serif", fontSize: "1.5rem" }}>lumina</div>
          <div style={{ fontSize: "0.8rem", color: COLORS.inkSoft, marginTop: 4, letterSpacing: "1px" }}>loading session...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container" style={{ minHeight: "100vh" }}>
      {/* Mobile Top bar */}
      <nav className="top-nav" style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, height: 52,
        display: "flex", alignItems: "center", padding: "0 1.25rem",
        background: "rgba(245,240,232,0.92)", backdropFilter: "blur(12px)",
        borderBottom: `1px solid ${COLORS.sandDark}` }}>
        <span style={{ fontFamily: "'DM Serif Display',serif", fontSize: "1.1rem", color: COLORS.ink }}>
          lumina<span style={{ color: COLORS.bark, fontStyle: "italic" }}>.</span>
        </span>
      </nav>

      {/* Desktop Sidebar */}
      <div className="sidebar">
        <div className="sidebar-logo">
          lumina<span style={{ color: COLORS.bark, fontStyle: "italic" }}>.</span>
        </div>
        <div className="sidebar-nav">
          {tabs.map(t => (
            <button
              key={t.id}
              className={`sidebar-item ${page === t.id ? "active" : ""} ${t.disabled ? "disabled" : ""}`}
              onClick={() => !t.disabled && setPage(t.id)}
              style={t.disabled ? { opacity: 0.4, cursor: "not-allowed" } : {}}
            >
              <span style={{ fontSize: "1.2rem", width: "24px", textAlign: "center" }}>{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Page content */}
      <div className="main-content" style={{ paddingTop: 64, paddingBottom: 64, width: "100%" }}>
        {pages[page]}
      </div>

      {/* Mobile Bottom nav */}
      <div className="bottom-nav">
        {tabs.map(t => (
          <button
            key={t.id}
            className={`btab${page === t.id ? " active" : ""}`}
            onClick={() => !t.disabled && setPage(t.id)}
            style={t.disabled ? { opacity: 0.4, cursor: "not-allowed" } : {}}
          >
            <span className="btab-icon">{t.icon}</span>
            <span>{t.label}</span>
            <div className="btab-dot" />
          </button>
        ))}
      </div>
    </div>
  );
}
