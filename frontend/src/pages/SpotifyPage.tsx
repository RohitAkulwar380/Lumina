import { useState, useEffect, useRef } from "react";
import { COLORS } from "../constants/theme";
import { useCountUp } from "../hooks/useCountUp";
import { Panel } from "../components/ui/Panel";
import { StatCard } from "../components/ui/StatCard";
import { StatBar } from "../components/ui/StatBar";
import { BarChart } from "../components/charts/BarChart";
import { Scatter } from "../components/charts/Scatter";
import { Donut } from "../components/charts/Donut";
import type { SessionInfo } from "../App";
import {
  MusicIcon,
  MoonIcon,
  SunIcon,
  LeafIcon,
  SparklesIcon,
  WaveIcon,
  SpinnerIcon
} from "../components/ui/Icons";

const API_BASE = "http://localhost:3000/api/v1";

interface SpotifyPageProps {
  sessionInfo: SessionInfo | null;
  onUploadSuccess: (sessionId: string, fileName: string, fileType: string, schema: any) => void;
  clearSession: () => void;
}

export function SpotifyPage({ sessionInfo, onUploadSuccess, clearSession }: SpotifyPageProps) {
  const [summary, setSummary] = useState<any>(null);
  const [timeline, setTimeline] = useState<any>(null);
  const [albums, setAlbums] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isMusicActive = sessionInfo?.active && (sessionInfo.fileType === "SPOTIFY_EXPORT" || sessionInfo.fileType === "LISTENING_CSV");

  useEffect(() => {
    if (!isMusicActive) return;

    const sessionId = localStorage.getItem("lumina_sessionId");
    if (!sessionId) return;

    Promise.all([
      fetch(`${API_BASE}/music/summary?sessionId=${sessionId}`).then(r => r.json()),
      fetch(`${API_BASE}/music/albums?sessionId=${sessionId}`).then(r => r.json()),
      fetch(`${API_BASE}/music/timeline?sessionId=${sessionId}`).then(r => r.json()),
    ]).then(([sumData, albumsData, timeData]) => {
      if (sumData.summary) setSummary(sumData.summary);
      if (timeData.series) setTimeline(timeData);
      
      if (albumsData.albums) {
        const colors = [COLORS.roseLight, COLORS.amberLight, COLORS.sageLight, COLORS.plumLight, COLORS.amberLight];
        const icons = [
          <MoonIcon style={{ width: 28, height: 28 }} />,
          <SunIcon style={{ width: 28, height: 28 }} />,
          <LeafIcon style={{ width: 28, height: 28 }} />,
          <SparklesIcon style={{ width: 28, height: 28 }} />,
          <WaveIcon style={{ width: 28, height: 28 }} />
        ];
        
        const mapped = albumsData.albums.slice(0, 5).map((a: any, i: number) => ({
          name: a.album,
          artist: a.artist,
          plays: a.plays,
          bg: colors[i % colors.length],
          icon: icons[i % icons.length],
          coverUrl: ""
        }));
        setAlbums(mapped);

        // Fetch cover arts
        mapped.forEach((album: any, i: number) => {
          fetch(`${API_BASE}/cover?artist=${encodeURIComponent(album.artist)}&album=${encodeURIComponent(album.name)}&type=album`)
            .then(res => res.json())
            .then(data => {
              if (data.url) {
                setAlbums(prev => {
                  const next = [...prev];
                  next[i] = { ...next[i], coverUrl: data.url };
                  return next;
                });
              }
            })
            .catch(console.error);
        });
      }
    }).catch(console.error);
  }, [isMusicActive]);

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
        alert(data.error || "Failed to classify file. Please try another JSON, ZIP, or CSV.");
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

  const hours = useCountUp(summary ? Math.round(summary.totalMinutes / 60) : 0, !!summary, "", "h");
  const artists = useCountUp(summary ? summary.uniqueArtists : 0, !!summary);

  const genres = [
    { label: "Pop", pct: 38, color: COLORS.rose },
    { label: "Electronic", pct: 22, color: COLORS.amber },
    { label: "R&B", pct: 18, color: COLORS.sage },
    { label: "Hip-Hop", pct: 14, color: COLORS.plum },
    { label: "Indie", pct: 8, color: COLORS.bark },
  ];

  const moods = [
    { label: "Energetic", bg: COLORS.amberLight, color: COLORS.amber },
    { label: "Happy", bg: COLORS.roseLight, color: COLORS.rose },
    { label: "Chill", bg: COLORS.sageLight, color: COLORS.sage },
    { label: "Melancholic", bg: COLORS.plumLight, color: COLORS.plum },
    { label: "Focus", bg: COLORS.sandMid, color: COLORS.bark },
  ];

  const features = [
    { name: "Danceability", val: 0.72, color: COLORS.rose },
    { name: "Energy", val: 0.68, color: COLORS.amber },
    { name: "Acousticness", val: 0.31, color: COLORS.sage },
    { name: "Valence", val: 0.58, color: COLORS.plum },
    { name: "Instrumentalness", val: 0.12, color: COLORS.bark },
  ];

  const scatter = Array.from({ length: 70 }, (_, i) => {
    const s = i * 2654435761 & 0xffffffff;
    const x = ((s >>> 0) % 900) / 1000 + 0.05;
    const y = ((s * 1234567 >>> 0) % 900) / 1000 + 0.05;
    const cols = [COLORS.rose, COLORS.amber, COLORS.sage];
    return { x, y, r: 4 + (i % 3), color: cols[i % 3] };
  });

  // Render Empty State if no active music session
  if (!isMusicActive) {
    return (
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "1.5rem" }} className="page-enter">
        <div className="fade-up" style={{ animationDelay: "0.05s", textAlign: "left", marginBottom: "2rem" }}>
          <div style={{ fontSize: "0.65rem", fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", color: COLORS.bark }}>Music Intelligence</div>
          <h1 style={{ fontFamily: "'DM Serif Display',serif", fontSize: "2.2rem", color: COLORS.ink, fontWeight: 400, marginTop: 4 }}>
            Connect listening <em style={{ fontStyle: "italic", color: COLORS.bark }}>data</em>
          </h1>
          <p style={{ fontSize: "0.88rem", color: COLORS.inkSoft, marginTop: 6, maxWidth: 500, lineHeight: 1.6 }}>
            Upload your Spotify history or any scrobbled CSV export to compute hours listend, top artists, mood energy, and unique tracking landscapes.
          </p>
        </div>

        {/* Upload Zone */}
        <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }} className="fade-up">
          <Panel delay={0.12} style={{ padding: 0, overflow: "hidden" }}>
            <div 
              className="upload-zone" 
              onDragOver={(e) => e.preventDefault()}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              style={{
                cursor: "pointer",
                opacity: isUploading ? 0.6 : 1,
                transition: "opacity 0.2s ease",
                padding: "3.5rem 2rem",
                borderRadius: 16,
                border: `2px dashed ${COLORS.sandDark}`
              }}
            >
              <div style={{ marginBottom: "1rem", display: "flex", justifyContent: "center", color: COLORS.bark }}>
                {isUploading ? (
                  <SpinnerIcon style={{ width: 44, height: 44 }} />
                ) : (
                  <MusicIcon style={{ width: 44, height: 44 }} />
                )}
              </div>
              <div style={{ fontSize: "1rem", color: COLORS.ink, fontWeight: 600 }}>
                {isUploading ? "Reading listening files..." : "Upload Spotify Export ZIP or JSON"}
              </div>
              <div style={{ fontSize: "0.8rem", color: COLORS.inkSoft, marginTop: 6 }}>
                or drag and drop your files here (.zip, .json, or listening .csv)
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                style={{ display: "none" }} 
                onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
                accept=".zip,.json,.csv"
              />
            </div>
          </Panel>

          {/* Guide Steps */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1.5rem", textAlign: "left" }}>
            <h3 style={{ fontFamily: "'DM Serif Display', serif", fontSize: "1.25rem", color: COLORS.ink, fontWeight: 400, borderBottom: `1px solid ${COLORS.sandDark}`, paddingBottom: "0.5rem" }}>
              How to retrieve your data
            </h3>
            
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.5rem" }}>
              <div>
                <span style={{ fontSize: "0.72rem", background: COLORS.sandMid, padding: "2px 8px", borderRadius: 4, fontWeight: 600, color: COLORS.bark }}>Step 1</span>
                <h4 style={{ fontSize: "0.88rem", fontWeight: 600, color: COLORS.ink, margin: "8px 0 4px" }}>Request Archive</h4>
                <p style={{ fontSize: "0.78rem", color: COLORS.inkSoft, lineHeight: 1.5 }}>
                  Go to your Spotify Account Privacy dashboard and request "Account Data" (standard files are delivered in hours, extended history takes a few days).
                </p>
              </div>

              <div>
                <span style={{ fontSize: "0.72rem", background: COLORS.sandMid, padding: "2px 8px", borderRadius: 4, fontWeight: 600, color: COLORS.bark }}>Step 2</span>
                <h4 style={{ fontSize: "0.88rem", fontWeight: 600, color: COLORS.ink, margin: "8px 0 4px" }}>Download ZIP</h4>
                <p style={{ fontSize: "0.78rem", color: COLORS.inkSoft, lineHeight: 1.5 }}>
                  You'll receive an email containing a link to download a ZIP archive containing files named <code style={{ fontFamily: "monospace" }}>StreamingHistory_music_*.json</code>.
                </p>
              </div>

              <div>
                <span style={{ fontSize: "0.72rem", background: COLORS.sandMid, padding: "2px 8px", borderRadius: 4, fontWeight: 600, color: COLORS.bark }}>Step 3</span>
                <h4 style={{ fontSize: "0.88rem", fontWeight: 600, color: COLORS.ink, margin: "8px 0 4px" }}>Upload & Analyze</h4>
                <p style={{ fontSize: "0.78rem", color: COLORS.inkSoft, lineHeight: 1.5 }}>
                  Drag the entire downloaded ZIP archive or single JSON files directly onto the dropzone above to build your dashboard instantly.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: "1rem", display: "flex", flexDirection: "column", gap: "1rem" }} className="page-enter">
      <div style={{ animationDelay: "0.05s" }} className="fade-up">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ fontSize: "0.65rem", fontWeight: 500, letterSpacing: "0.14em", textTransform: "uppercase", color: COLORS.bark }}>Music Intelligence</div>
            <h1 style={{ fontFamily: "'DM Serif Display',serif", fontSize: "1.75rem", color: COLORS.ink, fontWeight: 400 }}>
              Your Listening <em style={{ fontStyle: "italic", color: COLORS.bark }}>Universe</em>
            </h1>
            <p style={{ fontSize: "0.8rem", color: COLORS.inkSoft, marginTop: 4 }}>
              {summary ? `${summary.dateRange} · ${Math.round(summary.totalMinutes / 60)} hours · ${summary.uniqueTracks} tracks` : "Upload data to see insights"}
            </p>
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

      <div className="stats-grid">
        <StatCard label="Hours" value={hours} delta={summary ? "Analyzed" : "—"} delay={0.1} />
        <StatCard label="Artists" value={artists} delta="—" delay={0.15} />
        <StatCard label="Energy" value={summary ? "0.68" : "—"} delta="Medium-high" delay={0.2} />
      </div>

      {albums.length > 0 && (
        <Panel delay={0.25}>
          <div className="panel-title" style={{ marginBottom: 16 }}>Top Albums</div>
          <div style={{ 
            display: "grid", 
            gridTemplateColumns: "repeat(5, minmax(0, 1fr))", 
            gap: "1.25rem" 
          }}>
            {albums.map((t, i) => (
              <div 
                key={i} 
                style={{ 
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                  animation: "fadeUp 0.4s ease both",
                  animationDelay: `${0.3 + i * 0.07}s`,
                  cursor: "pointer",
                }}
                onMouseEnter={() => {
                  if (!t.coverUrl) return;
                  const proxyUrl = `http://localhost:3000/api/v1/proxy-image?url=${encodeURIComponent(t.coverUrl)}`;
                  const img = new Image();
                  img.crossOrigin = "Anonymous";
                  img.src = proxyUrl;
                  img.onload = () => {
                    try {
                      const canvas = document.createElement('canvas');
                      const ctx = canvas.getContext('2d');
                      if (!ctx) return;
                      canvas.width = img.width;
                      canvas.height = img.height;
                      ctx.drawImage(img, 0, 0);
                      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
                      
                      let r = 0, g = 0, b = 0, count = 0;
                      for (let j = 0; j < imageData.length; j += 40) {
                        r += imageData[j];
                        g += imageData[j+1];
                        b += imageData[j+2];
                        count++;
                      }
                      
                      if (count > 0) {
                        let rAvg = Math.floor(r / count);
                        let gAvg = Math.floor(g / count);
                        let bAvg = Math.floor(b / count);
                        
                        const max = Math.max(rAvg, gAvg, bAvg);
                        if (max > 0 && max < 200) {
                           const multiplier = 200 / max;
                           rAvg = Math.min(255, Math.floor(rAvg * multiplier));
                           gAvg = Math.min(255, Math.floor(gAvg * multiplier));
                           bAvg = Math.min(255, Math.floor(bAvg * multiplier));
                        }
  
                        document.documentElement.style.setProperty('--dynamic-bg', `rgba(${rAvg}, ${gAvg}, ${bAvg}, 0.55)`);
                      }
                    } catch (e) {
                      console.error("Canvas error", e);
                    }
                  };
                }}
                onMouseLeave={() => {
                  document.documentElement.style.removeProperty('--dynamic-bg');
                }}
              >
                {/* Cover Art Box */}
                <div style={{
                  aspectRatio: "1 / 1",
                  borderRadius: 12,
                  background: t.bg,
                  position: "relative",
                  overflow: "hidden",
                  transition: "transform 0.3s ease, box-shadow 0.3s ease",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)"
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = "translateY(-6px)";
                  e.currentTarget.style.boxShadow = "0 12px 24px rgba(0,0,0,0.15)";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.08)";
                }}
                >
                  {t.coverUrl ? (
                    <img src={t.coverUrl} alt={t.name} style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute", inset: 0 }} className="pop-in" />
                  ) : (
                    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: COLORS.bark }}>
                      {t.icon}
                    </div>
                  )}
                </div>
  
                {/* Text Info Below */}
                <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <div style={{ fontSize: "0.85rem", fontWeight: 700, color: COLORS.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    <span style={{ color: COLORS.inkSoft, marginRight: 6 }}>{i + 1}.</span>
                    {t.name}
                  </div>
                  <div style={{ fontSize: "0.75rem", color: COLORS.inkSoft, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {t.artist}
                  </div>
                  <div style={{ fontSize: "0.65rem", fontWeight: 600, color: COLORS.inkSoft, marginTop: 4, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                    {t.plays} Plays
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      )}

      <Panel delay={0.35}>
        <div className="panel-title">Genre Breakdown</div>
        <Donut data={genres} />
      </Panel>

      {timeline && timeline.labels.length > 0 && (
        <Panel delay={0.4}>
          <div className="panel-title">Listening by Month</div>
          <BarChart
            values={timeline.series.slice(-5)}
            labels={timeline.labels.slice(-5)}
            colors={[COLORS.sage, COLORS.sage, COLORS.sage, COLORS.bark, COLORS.sage]}
          />
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "0.9rem" }}>
            {moods.map((m, i) => (
              <span key={i} className="mood-tag"
                style={{ background: m.bg, color: m.color, borderColor: m.color }}>
                {m.label}
              </span>
            ))}
          </div>
        </Panel>
      )}

      <Panel delay={0.45}>
        <div className="panel-title">Audio Features</div>
        {features.map((f, i) => (
          <StatBar key={i} label={f.name} value={Math.round(f.val * 100)} percent={f.val} color={f.color} delay={0.5 + i * 0.07} />
        ))}
      </Panel>

      <Panel delay={0.55}>
        <div className="panel-title">Energy × Valence — Track Landscape</div>
        <Scatter points={scatter} />
      </Panel>
    </div>
  );
}
