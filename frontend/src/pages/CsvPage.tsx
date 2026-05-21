import { useState, useRef, useEffect } from "react";
import { COLORS } from "../constants/theme";
import { useCountUp } from "../hooks/useCountUp";
import { Panel } from "../components/ui/Panel";
import { StatCard } from "../components/ui/StatCard";
import { StatBar } from "../components/ui/StatBar";
import { LineChart } from "../components/charts/LineChart";
import type { SessionInfo } from "../App";
import { GridIcon, SpinnerIcon, SwapIcon } from "../components/ui/Icons";

const API_BASE = "http://localhost:3000/api/v1";

interface CsvPageProps {
  sessionInfo: SessionInfo | null;
  onUploadSuccess: (sessionId: string, fileName: string, fileType: string, schema: any) => void;
  clearSession: () => void;
}

export function CsvPage({ sessionInfo, onUploadSuccess, clearSession }: CsvPageProps) {
  const [summary, setSummary] = useState<any>(null);
  const [timeline, setTimeline] = useState<any>(null);
  const [platforms, setPlatforms] = useState<any[]>([]);
  const [previewRows, setPreviewRows] = useState<any[]>([]);
  const [genreData, setGenreData] = useState<any[]>([]);
  
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const compactFileInputRef = useRef<HTMLInputElement>(null);

  const isActive = sessionInfo?.active || false;
  const schema = sessionInfo?.schema;
  const fileName = sessionInfo?.fileName;

  // Animated streams
  const streams = useCountUp(summary?.totalPlays || 0, !!summary);
  const minutes = useCountUp(summary?.totalMinutes || 0, !!summary);
  const artistsCount = useCountUp(summary?.uniqueArtists || 0, !!summary);

  // Fetch metrics when active session is ready
  useEffect(() => {
    if (!isActive) return;

    const sessionId = localStorage.getItem("lumina_sessionId");
    if (!sessionId) return;
    
    Promise.all([
      fetch(`${API_BASE}/music/summary?sessionId=${sessionId}`).then(r => r.json()),
      fetch(`${API_BASE}/music/timeline?sessionId=${sessionId}`).then(r => r.json()),
      fetch(`${API_BASE}/music/platform?sessionId=${sessionId}`).then(r => r.json()),
      fetch(`${API_BASE}/music/preview?sessionId=${sessionId}`).then(r => r.json()),
      fetch(`${API_BASE}/music/genres?sessionId=${sessionId}`).then(r => r.json()),
    ]).then(([sumData, timeData, platData, prevData, genData]) => {
      if (sumData.summary) setSummary(sumData.summary);
      if (timeData.series) setTimeline(timeData);
      if (platData.platform) setPlatforms(platData.platform);
      if (prevData.preview) setPreviewRows(prevData.preview);
      if (genData.genres) setGenreData(genData.genres);
    }).catch(console.error);
  }, [isActive]);

  // Handle file drop/upload
  const handleUpload = async (file: File) => {
    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`${API_BASE}/upload`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        onUploadSuccess(data.sessionId, data.fileName, data.fileType, data.schema);
      } else {
        alert(data.error || "Could not parse CSV. Ensure it is a valid comma-separated values file.");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to upload file");
    } finally {
      setIsUploading(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleUpload(e.dataTransfer.files[0]);
    }
  };

  const genreColors = [COLORS.bark, COLORS.sage, COLORS.rose, COLORS.amber, COLORS.plum];

  // Render Empty State if no active data
  if (!isActive) {
    return (
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "1.5rem" }} className="page-enter">
        <div className="fade-up" style={{ animationDelay: "0.05s", textAlign: "left", marginBottom: "2rem" }}>
          <div style={{ fontSize: "0.65rem", fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", color: COLORS.bark }}>Data Upload</div>
          <h1 style={{ fontFamily: "'DM Serif Display',serif", fontSize: "2.2rem", color: COLORS.ink, fontWeight: 400, marginTop: 4 }}>
            Spreadsheet & CSV <em style={{ fontStyle: "italic", color: COLORS.bark }}>Analysis</em>
          </h1>
          <p style={{ fontSize: "0.88rem", color: COLORS.inkSoft, marginTop: 6, maxWidth: 500, lineHeight: 1.6 }}>
            Upload any standardized listening log or activities CSV. Lumina automatically detects row formats and plots your data over time.
          </p>
        </div>

        <div className="fade-up" style={{ animationDelay: "0.12s" }}>
          <Panel style={{ padding: 0, overflow: "hidden" }}>
            <div 
              className="upload-zone" 
              onDragOver={(e) => e.preventDefault()}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              style={{
                cursor: "pointer",
                opacity: isUploading ? 0.6 : 1,
                transition: "opacity 0.2s ease",
                padding: "4.5rem 2rem",
                borderRadius: 16,
                border: `2px dashed ${COLORS.sandDark}`
              }}
            >
              <div style={{ marginBottom: "1rem", display: "flex", justifyContent: "center", color: COLORS.bark }}>
                {isUploading ? (
                  <SpinnerIcon style={{ width: 44, height: 44 }} />
                ) : (
                  <GridIcon style={{ width: 44, height: 44 }} />
                )}
              </div>
              <div style={{ fontSize: "1rem", color: COLORS.ink, fontWeight: 600 }}>
                {isUploading ? "Parsing Spreadsheet..." : "Upload Listening History CSV"}
              </div>
              <div style={{ fontSize: "0.8rem", color: COLORS.inkSoft, marginTop: 6 }}>
                or drag and drop your spreadsheet file here (.csv, .tsv)
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                style={{ display: "none" }} 
                onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
                accept=".csv,.tsv"
              />
            </div>
          </Panel>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: "1rem", display: "flex", flexDirection: "column", gap: "1rem" }} className="page-enter">
      
      {/* Title block with delete option */}
      <div className="fade-up" style={{ animationDelay: "0.05s" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ fontSize: "0.65rem", fontWeight: 500, letterSpacing: "0.14em", textTransform: "uppercase", color: COLORS.bark }}>Listening History</div>
            <h1 style={{ fontFamily: "'DM Serif Display',serif", fontSize: "1.75rem", color: COLORS.ink, fontWeight: 400 }}>
              Spreadsheet <em style={{ fontStyle: "italic", color: COLORS.bark }}>Dashboard</em>
            </h1>
            {fileName && (
              <p style={{ fontSize: "0.8rem", color: COLORS.inkSoft, marginTop: 4 }}>
                {fileName} · {summary?.totalPlays?.toLocaleString() || 0} streams detected
              </p>
            )}
          </div>
          
          <button
            onClick={clearSession}
            style={{
              background: COLORS.cream, border: `1px solid ${COLORS.sandDark}`, color: COLORS.rose,
              fontSize: "0.75rem", fontWeight: 600, cursor: "pointer",
              padding: "6px 12px", borderRadius: 8, transition: "all 0.2s"
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = COLORS.roseLight;
              e.currentTarget.style.borderColor = COLORS.rose;
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = COLORS.cream;
              e.currentTarget.style.borderColor = COLORS.sandDark;
            }}
          >
            Clear Data
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="stats-grid">
        <StatCard label="Total Streams" value={streams} delta={summary ? "Analyzed" : ""} delay={0.1} />
        <StatCard label="Minutes Listened" value={minutes} delta={summary?.dateRange || ""} delay={0.15} />
        <StatCard label="Unique Artists" value={artistsCount} delta="" delay={0.2} />
        {schema?.hasPlatform ? (
          <StatCard label="Top Platform" value={platforms.length > 0 ? platforms[0].platform : "—"} delta="" delay={0.25} />
        ) : (
          <StatCard label="Top Genre" value={genreData.length > 0 ? genreData[0].name : "—"} delta="" delay={0.25} />
        )}
      </div>

      {/* Trends Line Chart */}
      {timeline && timeline.series.length > 0 && (
        <Panel delay={0.3}>
          <div className="panel-title">Streaming Trend</div>
          <LineChart
            series={timeline.series}
            labels={timeline.labels}
          />
          <div style={{ display: "flex", gap: "1rem", marginTop: "0.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
              <div style={{ width: 14, height: 2, background: COLORS.bark, borderRadius: 2 }} />
              <span style={{ fontSize: "0.68rem", color: COLORS.inkSoft }}>Plays Over Time</span>
            </div>
          </div>
        </Panel>
      )}

      {/* Genres and Platform Distribution */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1rem" }}>
        {schema?.hasGenre && genreData.length > 0 && (
          <Panel delay={0.38}>
            <div className="panel-title">Top Genres</div>
            {genreData.map((g, i) => {
              const max = genreData[0].plays;
              return (
                <StatBar key={i} label={g.name} value={g.plays} percent={g.plays / max} color={genreColors[i % genreColors.length]} delay={0.4 + i * 0.07} />
              );
            })}
          </Panel>
        )}

        {schema?.hasPlatform && platforms.length > 0 && (
          <Panel delay={0.48}>
            <div className="panel-title">Platform Usage</div>
            {platforms.map((p, i) => {
              const total = platforms.reduce((acc, curr) => acc + curr.plays, 0);
              const percentage = Math.round((p.plays / total) * 100);
              const pColors = [COLORS.bark, COLORS.sage, COLORS.rose, COLORS.amber, COLORS.plum];
              const pColor = pColors[i % pColors.length];
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", padding: "0.5rem 0",
                  borderBottom: i < platforms.length - 1 ? `1px solid ${COLORS.sandMid}` : "none" }}>
                  <span style={{ width: 110, fontSize: "0.8rem", color: COLORS.ink, flexShrink: 0 }}>{p.platform}</span>
                  <div style={{ flex: 1, height: 8, background: COLORS.sandMid, borderRadius: 99, overflow: "hidden", margin: "0 0.65rem" }}>
                    <div className="stat-bar-fill" style={{ width: `${percentage}%`, background: pColor, animationDelay: `${0.5 + i * 0.08}s` }} />
                  </div>
                  <span style={{ fontSize: "0.78rem", color: COLORS.inkSoft, fontWeight: 500, minWidth: 30, textAlign: "right" }}>{percentage}%</span>
                </div>
              )
            })}
          </Panel>
        )}
      </div>

      {/* Persistent/Compact upload zone at the bottom */}
      <Panel delay={0.56}>
        <div 
          className="upload-zone" 
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
          onClick={() => compactFileInputRef.current?.click()}
          style={{ cursor: "pointer", opacity: isUploading ? 0.5 : 1, transition: "opacity 0.2s ease", padding: "1.25rem" }}
        >
          <div style={{ marginBottom: "0.25rem", display: "flex", justifyContent: "center", color: COLORS.bark }}>
            {isUploading ? <SpinnerIcon style={{ width: 22, height: 22 }} /> : <SwapIcon style={{ width: 22, height: 22 }} />}
          </div>
          <div style={{ fontSize: "0.8rem", color: COLORS.ink, fontWeight: 500 }}>
            {isUploading ? "Uploading file..." : "Swap / Upload another CSV"}
          </div>
          <div style={{ fontSize: "0.7rem", color: COLORS.inkSoft, marginTop: 2 }}>or drag file here · .csv .tsv</div>
          <input 
            type="file" 
            ref={compactFileInputRef} 
            style={{ display: "none" }} 
            onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
            accept=".csv,.tsv"
          />
        </div>
      </Panel>

      {/* Row Log Preview */}
      {previewRows.length > 0 && (
        <Panel delay={0.62}>
          <div className="panel-title" style={{ marginBottom: "0.75rem" }}>Streaming Log Preview</div>
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead>
                <tr>{["Date", "Track", "Artist", "Duration", "Platform", "Status"].map(h => <th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {previewRows.map((row, i) => (
                  <tr key={i}>
                    <td>{new Date(row.timestamp).toLocaleDateString()}</td>
                    <td style={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.track}</td>
                    <td>{row.artist}</td>
                    <td>{row.durationMs ? `${Math.round(row.durationMs / 1000)}s` : "—"}</td>
                    <td>{row.platform || "—"}</td>
                    <td>
                      <span className="badge" style={{ background: COLORS.sageLight, color: COLORS.sage }}>processed</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </div>
  );
}
