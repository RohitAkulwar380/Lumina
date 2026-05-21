# lumina.
## Product Requirements Document

| | |
|---|---|
| **Version** | 1.1 — Spotify API Removed |
| **Status** | Draft |
| **Stack** | Node.js / TypeScript / React |
| **Owner** | Rohit |
| **Audience** | Personal / End users seeking data + listening insights |

> **v1.1 Change:** Spotify OAuth and live API integration have been dropped entirely. All music insight functionality now runs from uploaded data files — Spotify's own data export (JSON), or any listening history CSV. No third-party API dependency, no Premium requirement, no OAuth flow.

---

## Table of Contents

1. [Overview](#1-overview)
2. [Target Users & Use Cases](#2-target-users--use-cases)
3. [Pages & Features](#3-pages--features)
4. [Data Sources & File Formats](#4-data-sources--file-formats)
5. [Backend Architecture](#5-backend-architecture)
6. [Frontend Architecture](#6-frontend-architecture)
7. [Data Models](#7-data-models)
8. [Development Phases](#8-development-phases)
9. [Open Questions & Decisions](#9-open-questions--decisions)

---

## 1. Overview

Lumina is a personal data intelligence platform — a calm, minimal web application that transforms raw personal data into clear, interactive insights. It is not a business analytics dashboard. It is not a tool for marketers or revenue teams. It is for the individual who wants to understand their own patterns: what they listen to, when they listen, how their data looks over time, and what it all means.

The design language is intentional and distinct — warm sand tones, serif editorial typography (DM Serif Display), and animated SVG charts that feel considered rather than corporate. Every screen in Lumina should feel like opening a well-designed magazine, not a SaaS dashboard.

> **Core Philosophy:** Insight without noise. Every feature serves the user's curiosity about their own data — nothing more.

### 1.1 Problem Statement

Personal data — listening history exports, CSV files, activity logs — is either:

- Locked inside closed platforms with limited or ugly analytics (Spotify Wrapped once a year)
- Exported as raw JSON or CSV files that require Excel or Python knowledge to interpret
- Sent through generic BI tools designed for business teams, not individuals

Lumina fills this gap: a personal, privacy-first, beautifully designed interface for understanding your own data — with zero API dependencies, zero accounts, and zero lock-in.

### 1.2 Goals

1. Accept any well-formed CSV or Spotify data export and generate instant visual insights with zero configuration
2. Detect the shape of uploaded data and render the most appropriate charts automatically
3. Specialise the Music page for listening history data — detecting plays, artists, timestamps, and genres without needing the Spotify API
4. Provide a natural language "Ask your data" interface powered by an AI backend
5. Deliver all of this in a cozy, minimal interface that feels delightful on both desktop and mobile
6. Remain fully user-owned — no accounts required, data never leaves the user's session

### 1.3 Non-Goals

- No Spotify OAuth or live API integration of any kind
- No third-party music platform API (YouTube Music, Apple Music, Last.fm) in v1
- No revenue, streaming payout, or artist dashboard features
- No social features, sharing, or public profiles in v1
- No real-time data streaming — batch uploads only
- No mobile native app — responsive web only

---

## 2. Target Users & Use Cases

### 2.1 Primary User

A technically comfortable individual — developer, student, or curious power user — who:

- Has exported their Spotify data from Spotify's privacy settings, or has any CSV of listening/activity history
- Wants more than Spotify Wrapped: month-by-month breakdowns, listening-by-hour heatmaps, artist trends over time
- Is comfortable downloading a data export and uploading a file, but does not want to write code
- Appreciates well-designed interfaces — would notice and care if a chart looked cheap

### 2.2 Core Use Cases

| ID | Use Case | Data Source |
|---|---|---|
| UC-01 | Upload Spotify data export and see listening habits over time | Spotify JSON export |
| UC-02 | See top artists, top tracks, and play count distributions | Listening history CSV/JSON |
| UC-03 | Understand listening patterns by hour of day and day of week | Timestamp data in export |
| UC-04 | Upload any generic CSV and get instant summary stats and trend charts | Any CSV |
| UC-05 | See category/segment breakdowns from a categorical CSV | Any CSV |
| UC-06 | Ask a natural language question about uploaded data and get an AI insight | Any uploaded file |
| UC-07 | See cross-file patterns when both a music file and a generic CSV are loaded | Combined |

---

## 3. Pages & Features

Lumina has four primary views, accessible from the bottom navigation bar on mobile and a top pill tab bar on desktop. All transitions animate with a consistent fade-up entrance. Every chart animates on first render.

### 3.1 Home

The landing view. Shown on first load and when no data is uploaded. Serves as the entry point and orientation screen.

**Content**
- Animated hero: product name, tagline, one-line description
- Two primary upload cards: Music / Listening History, and Generic CSV — each opens the relevant page
- A third card: Combined View (greyed out until at least one file is loaded)
- Instruction line: "Start by uploading a file — no account needed"

**Behaviour**
- All text and cards animate in sequentially on load (staggered fade-up)
- Tapping a source card navigates immediately with a page transition
- If a music file was already uploaded in the session, the Music card shows the filename and a green dot
- If a CSV was already uploaded, the CSV card shows the filename

---

### 3.2 Music

The listening intelligence page. Accepts a Spotify data export (JSON) or any CSV that contains listening history. The backend detects the file format and maps columns accordingly.

**Empty state:** Full-page upload zone with instructions for how to export Spotify data, and a note that any listening history CSV works too.

**Once a file is loaded, the following panels render:**

#### Stat Cards Row

| Metric | How it's derived | Display |
|---|---|---|
| Total Plays | Row count of play events | Animated count-up |
| Unique Artists | Distinct values in artist column | Animated count-up |
| Unique Tracks | Distinct values in track name column | Animated count-up |
| Date Range | Min and max of timestamp column | e.g. "Jan 2023 – May 2025" |

#### Top Tracks List
- Ranked list of top 10 tracks by play count, showing top 5 by default with "Show more" toggle
- Each row: rank number, colour-coded dot, track name, artist name, play count
- Rows animate in sequentially from left (fade-right, staggered)
- Dot colour assigned per artist from the mood palette (consistent per artist across the session)

#### Top Artists Bar Chart
- Vertical bar chart of top 8 artists by play count
- Bars animate up from baseline on mount
- Highest bar highlighted in bark, others in sage
- Tapping a bar shows exact play count

#### Genre Breakdown Donut
- Only rendered if a genre column is present in the data
- Animated SVG donut drawing each segment progressively
- Segments coloured per mood palette
- Inline legend with label and percentage
- If no genre column: replaced by a **Play Count Distribution histogram** (tracks played 1×, 2–5×, 6–10×, 10×+)

#### Listening by Month Bar Chart
- Vertical bar chart showing play count per calendar month across the full date range
- Bars animate up from baseline on mount
- Highest month highlighted in bark, others in sage
- Mood/energy pill badges below if energy or mood columns are present — otherwise omitted

#### Listening by Hour Heatmap
- Only rendered if timestamp includes time-of-day (not just date)
- 24 vertical columns, one per hour (midnight to 11pm)
- Column height encodes relative play count intensity
- Colour scale in sage green (light = low, dark = high)

#### Listening by Day of Week Chart
- 7-bar chart (Mon–Sun) showing play distribution across weekdays
- Derived from timestamp column
- Peak day highlighted in bark

#### Streak & Consistency Panel
- Longest listening streak (consecutive days with at least one play)
- Most active month
- Displayed as two stat cards side by side

#### Play Count Over Time Line Chart
- Line chart showing monthly plays over the full date range
- SVG path animates draw on mount
- If data spans multiple years: year-on-year comparison as a second dashed series

---

### 3.3 Data (CSV)

The generic CSV analysis page. Accepts any well-formed CSV and auto-generates the most appropriate insight dashboard based on detected column types.

**Empty state:** Full-page upload zone.

**Once a file is loaded:**

#### Upload Summary Bar
- Filename, row count, column count, detected column types shown as a compact bar below the page title
- Example: `habits.csv · 248 rows · 9 columns · 2 date · 4 numeric · 3 categorical`

#### Auto-generated Stat Cards
- Up to 4 key metrics detected automatically from numeric columns
- For each: sum, mean, or count depending on column name heuristics
- Each card: label, animated count-up value, delta indicator if a date column enables period comparison

#### Trend Line Chart
- Rendered if at least one date column and one numeric column are detected
- Primary numeric column plotted as a time series
- SVG path animates draw (`stroke-dashoffset`) on mount
- Two series if a natural comparison period exists (solid vs. dashed line)
- Auto-scaled y-axis, human-readable x-axis labels

#### Category Breakdown Bars
- Rendered if at least one categorical column is detected
- Horizontal bars showing value distribution for the top categorical column
- Top 5 values shown, remainder collapsed into "Other"
- Each bar a different accent colour from the palette
- Bars animate fill-width on mount

#### Secondary Category Donut
- If a second categorical column is detected, rendered as a small donut alongside the bars
- Same animated draw behaviour as the Music donut

#### Scatter Plot
- Rendered if two or more numeric columns are detected
- First numeric on x-axis, second on y-axis
- Points fade in staggered on mount
- Point colour from palette based on a categorical column if present

#### Data Preview Table
- First 10 rows of the uploaded file
- Column headers auto-detected
- String cells with ≤ 5 unique values auto-badge with colour
- Horizontally scrollable on mobile

#### Upload Zone (persistent)
- Compact re-upload zone at the bottom to swap the active file

---

### 3.4 Overview (Combined)

The synthesis view. Meaningful when both a music file and a generic CSV are loaded.

**If only one file is loaded:** renders with a prompt to upload the second source, alongside insights from the single loaded file.

#### Summary Stat Cards
- Files loaded (count, filenames)
- Total records across all files
- Insights generated (count)

#### Insight Feed
- 4–6 AI-generated insight cards, each with an icon, plain-language body, and source tag (Music / Data / Combined)
- Cards animate in from left on mount (staggered)
- Tapping an insight navigates to the relevant page

#### Activity Heatmap Calendar
- 12-week contribution-style heatmap if timestamp data is available in either file
- 7 rows (days of week) × 84 columns (days)
- Colour intensity in sage green represents combined event count
- 5-step legend below the grid

#### Source Completeness Bars
- Horizontal bars showing detected data richness per file (% of expected columns present)
- Prompts user to re-upload with a richer export if richness is low

#### Weekly Rhythm Chart
- 7-bar chart combining activity from all loaded files by day of week
- Peak days highlighted in bark

---

## 4. Data Sources & File Formats

### 4.1 Spotify Data Export (JSON)

Request at **spotify.com/account/privacy**. Arrives as a `.zip`. Lumina uses:

| File | Contents | Used for |
|---|---|---|
| `StreamingHistory_music_*.json` | Play events with `endTime`, `artistName`, `trackName`, `msPlayed` | All Music page charts |
| `YourLibrary.json` | Saved tracks, albums, artists | Optional enrichment |

**Key field mapping:**

| Spotify field | Lumina internal |
|---|---|
| `endTime` | `timestamp` |
| `artistName` | `artist` |
| `trackName` | `track` |
| `msPlayed` | `durationMs` |

**Accepted formats:** `.zip` (auto-extracted server-side), or raw `StreamingHistory_music_0.json` directly.

### 4.2 Generic Listening History CSV

Any CSV with at minimum: a timestamp/date column, a track/song column, and an artist column.

Optional columns that unlock additional charts:

| Column | Chart unlocked |
|---|---|
| `genre` | Genre donut |
| `energy`, `valence`, `danceability` | Audio feature bars |
| `play_count` or `streams` | Used instead of row-count frequency |

**Compatible sources:** Last.fm export, ListenBrainz, Apple Music data export, any custom scrobbler.

### 4.3 Generic CSV (Data page)

Any `.csv`, `.tsv`, or `.xlsx`. No schema required. Backend adapts to detected shape.

**Size limit:** 10MB in v1. Files above 50,000 rows are stratified-sampled for performance.

### 4.4 File Detection & Routing Logic

```
1. Is this a .zip?
   → Extract, find StreamingHistory*.json → SPOTIFY_EXPORT

2. Is this a .json?
   → Array with { endTime, artistName, trackName } → SPOTIFY_EXPORT
   → Otherwise → unsupported in v1

3. Is this a .csv / .tsv / .xlsx?
   a. Fuzzy-match headers against listening history patterns
      (artist, track, played_at, scrobble…) → LISTENING_CSV → Music page
   b. Otherwise → GENERIC_CSV → Data page

4. Frontend receives { fileType, routeTo, schema }
   → Auto-navigates to the correct page
```

---

## 5. Backend Architecture

### 5.1 Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Runtime | Node.js 20+ | Server environment |
| Language | TypeScript | Type safety |
| Framework | Express 5 or Hono | Routing and middleware |
| CSV Parsing | `csv-parse` | CSV/TSV parsing |
| XLSX Parsing | `xlsx` (SheetJS) | Excel support |
| ZIP Extraction | `adm-zip` or `unzipper` | Spotify export `.zip` |
| AI Layer | Anthropic Claude API | Insights + Ask |
| Session Store | In-memory Map (v1) → Redis (v2) | Session + file cache |
| File Uploads | `multer` + temp filesystem | Upload handling |

### 5.2 API Route Map

> All routes prefixed `/api/v1`. All responses: `{ data, meta, error }`.

#### Upload — `/api/v1/upload`

| Method | Route | Description | Response |
|---|---|---|---|
| POST | `/` | Classify file, parse, return schema | `{ fileType, routeTo, schema, sessionId }` |
| DELETE | `/` | Clear uploaded file from session | `{ cleared }` |

#### Music — `/api/v1/music`

| Method | Route | Description | Response |
|---|---|---|---|
| GET | `/summary` | Total plays, artists, tracks, date range | `{ plays, artists, tracks, dateRange }` |
| GET | `/top-tracks` | Top N tracks by play count | `{ tracks[] }` |
| GET | `/top-artists` | Top N artists by play count | `{ artists[] }` |
| GET | `/by-month` | Play count per calendar month | `{ months[] }` |
| GET | `/by-hour` | Play count per hour 0–23 | `{ hours[24] }` |
| GET | `/by-day` | Play count per weekday 0–6 | `{ days[7] }` |
| GET | `/genres` | Genre distribution if column present | `{ genres[] } \| null` |
| GET | `/audio-features` | Feature values if columns present | `{ features{} } \| null` |
| GET | `/streaks` | Longest streak, most active month | `{ longestStreak, mostActiveMonth }` |
| GET | `/timeline` | Monthly plays over full date range | `{ series[], labels[] }` |

#### Data — `/api/v1/data`

| Method | Route | Description | Response |
|---|---|---|---|
| GET | `/summary` | Key metrics from numeric columns | `{ stats[], meta }` |
| GET | `/trend` | Time-series if date + numeric detected | `{ series[], labels[] }` |
| GET | `/categories` | Top category distribution | `{ categories[] }` |
| GET | `/scatter` | Two-numeric scatter coordinates | `{ points[] }` |
| GET | `/table` | First N rows for preview | `{ rows[], headers[] }` |

#### AI — `/api/v1/ask`

| Method | Route | Description | Notes |
|---|---|---|---|
| POST | `/query` | NL question → streamed response | SSE, token-by-token |
| GET | `/insights` | Pre-generated insight feed | `{ insights[] }` cached |
| POST | `/regenerate` | Force refresh insight feed | Async |

### 5.3 Column Detection

**Type classification:**
- `date` — parseable as ISO 8601, `YYYY-MM-DD`, `DD/MM/YYYY`, Unix timestamp; or name matches `date`, `time`, `timestamp`, `played_at`, `end_time`
- `numeric` — all non-null values are float/integer; not an ID column
- `categorical` — string type, cardinality < 20% of row count
- `id` — near-100% cardinality, name ends in `_id`
- `text` — string, high cardinality, long average value

**Listening history fuzzy header map:**

| Patterns matched | Maps to |
|---|---|
| `artist`, `artist_name`, `artistName`, `creator` | `artist` |
| `track`, `song`, `title`, `trackName`, `track_name` | `track` |
| `played_at`, `endTime`, `end_time`, `timestamp`, `date` | `timestamp` |
| `ms_played`, `msPlayed`, `duration_ms` | `durationMs` |
| `genre`, `genres`, `track_genre` | `genre` |
| `energy`, `valence`, `danceability`, `acousticness` | audio features |

### 5.4 AI Insight Generation

**Pre-generation:** triggered after upload. Backend compiles a context summary and sends one prompt for 4–6 insights in JSON. Cached in session.

**Interactive query:** user question + data context → Claude → SSE stream back to client.

> **Context rule:** Never sends raw rows to the AI. Sends computed summary only: column names/types, row count, date range, top 5 values per categorical, min/mean/max per numeric.

---

## 6. Frontend Architecture

### 6.1 Tech Stack

- React 18+ with TypeScript
- Vite as build tool
- No UI component library — all components custom
- All charts: custom SVG, no Recharts or Chart.js
- Animations: pure CSS keyframes + React state
- Routing: `useState`-based page switching
- Data fetching: native `fetch` with custom hook layer

### 6.2 Custom Hooks

| Hook | Responsibility |
|---|---|
| `useUpload()` | File drop/browse, POST to `/api/v1/upload`, returns `fileType + schema` |
| `useMusic()` | Fetches all `/api/v1/music/*`, returns structured chart data |
| `useData()` | Fetches all `/api/v1/data/*`, returns structured chart data |
| `useInsights()` | Fetches insight feed, exposes `regenerate()` |
| `useAsk()` | Manages SSE connection, streams tokens into state |
| `useSession()` | Reads session state (which files are loaded) |

### 6.3 Component Structure

> Components are dumb renderers — receive props, render. No component fetches its own data.

| Component | Responsibility |
|---|---|
| `<App />` | Root: page state, nav + active page |
| `<BottomNav />` | Mobile-only fixed bottom tab bar |
| `<TopNav />` | Desktop-only pill tab bar + logo |
| `<HomePage />` | Hero, upload cards, session indicators |
| `<MusicPage />` | Consumes `useMusic()`, renders all Music panels |
| `<DataPage />` | Consumes `useData()`, renders all Data panels |
| `<OverviewPage />` | Consumes both hooks, renders synthesis view |
| `<UploadZone />` | Drag-drop + tap-to-browse, emits to `useUpload()` |
| `<StatCard />` | Animated count-up card |
| `<BarChartV />` | Vertical bar chart SVG |
| `<BarChartH />` | Horizontal progress bars |
| `<DonutChart />` | Animated SVG donut + legend |
| `<LineChart />` | Animated SVG line (single or dual series) |
| `<ScatterPlot />` | SVG scatter with staggered entrance |
| `<HeatmapHour />` | 24-column hour-of-day heatmap |
| `<CalHeatmap />` | 12-week contribution calendar |
| `<TrackList />` | Ranked track/artist list rows |
| `<InsightFeed />` | AI insight cards |
| `<AskPanel />` | Text input + SSE-streamed response |
| `<DataTable />` | Scrollable preview table with auto-badge cells |
| `<EmptyState />` | Full-page upload prompt with format instructions |

### 6.4 Chart-to-Data Mapping

| Chart | Required data | If absent |
|---|---|---|
| Top Tracks List | `track` + play count | Hidden |
| Top Artists Bar | `artist` + play count | Hidden |
| Genre Donut | `genre` column | Play count histogram instead |
| Monthly Bar | `timestamp` with month resolution | Hidden |
| Hour Heatmap | `timestamp` with time-of-day | Hidden |
| Day of Week Bar | `timestamp` | Hidden |
| Audio Feature Bars | `energy`, `valence`, etc. | Hidden |
| Trend Line | date + numeric column | Hidden |
| Category Bars | categorical column | Hidden |
| Scatter | 2+ numeric columns | Hidden |

No chart renders a placeholder when data is absent — it simply does not appear and the layout reflows naturally.

### 6.5 Design System

#### Typography
- **Display:** DM Serif Display — page titles and hero text only
- **Body / UI:** DM Sans — all labels, values, body text, nav
- **Monospace:** system fallback — file names, code

#### Colour Palette

| Token | Hex | Usage |
|---|---|---|
| `--sand` | `#F5F0E8` | Page background |
| `--sand-mid` | `#EAE3D5` | Panel backgrounds, bar tracks |
| `--sand-dark` | `#D4C9B5` | Borders, dividers, inactive bars |
| `--bark` | `#7A5C3A` | Primary accent, peak bars, logo |
| `--ink` | `#2A2218` | Primary text, headings |
| `--ink-soft` | `#7A6E60` | Secondary text, labels, captions |
| `--sage` | `#5E9E72` | Bar fills, heatmap, positive deltas |
| `--sage-light` | `#C8E6D0` | Positive badge backgrounds |
| `--rose` | `#C46B5A` | Accent 1, error states |
| `--rose-light` | `#F5D8D3` | Rose badge backgrounds |
| `--amber` | `#C4903A` | Accent 2, warnings |
| `--amber-light` | `#F5E5C0` | Amber badge backgrounds |
| `--plum` | `#7A4E8A` | Accent 3 |
| `--plum-light` | `#E8D5F0` | Plum badge backgrounds |
| `--cream` | `#FDFAF5` | Panel card backgrounds |

#### Animation Keyframes

| Name | Definition | Usage |
|---|---|---|
| `fadeUp` | `opacity 0→1` + `translateY 14px→0` · 0.45s ease | Page enters, panels |
| `fadeRight` | `opacity 0→1` + `translateX -10px→0` · 0.4s ease | List rows, insight cards |
| `popIn` | `opacity 0→1` + `scale 0.85→1` · 0.4s ease | Dots, donut segments, scatter points |
| `drawDash` | `stroke-dashoffset 600→0` · 1.2s ease | Line charts |
| `growBar` | `width/height 0→target` · 0.9s `cubic-bezier(0.16, 1, 0.3, 1)` | Bar charts |

List rows stagger: `animationDelay` increments `0.07s` per item.

#### Responsive Breakpoints

| Breakpoint | Layout |
|---|---|
| Mobile `< 640px` | Bottom tab nav, logo-only top bar, 1-column grid, 1rem padding |
| Desktop `≥ 640px` | Top pill tab nav, bottom nav hidden, 2–3 column grid, 1.5rem padding |

---

## 7. Data Models

### 7.1 Session Object

```ts
interface Session {
  sessionId: string

  music: {
    fileName:    string | null
    fileType:    'SPOTIFY_EXPORT' | 'LISTENING_CSV' | null
    parsedPath:  string | null
    schema:      ColumnMap | null
    summary:     MusicSummary | null
  }

  data: {
    fileName:    string | null
    parsedPath:  string | null
    schema:      ColumnSchema[] | null
    summary:     DataSummary | null
  }

  insights: {
    feed:          Insight[] | null
    generatedAt:   number | null
  }
}
```

### 7.2 ColumnSchema

```ts
interface ColumnSchema {
  name:        string
  type:        'numeric' | 'categorical' | 'date' | 'text' | 'id'
  nullable:    boolean
  cardinality: number
  sample:      string[]
  min?:        number
  max?:        number
  mean?:       number
}
```

### 7.3 ColumnMap (Music files)

```ts
interface ColumnMap {
  timestamp:         string | null   // source column mapped to this role
  artist:            string | null
  track:             string | null
  durationMs:        string | null
  genre:             string | null
  energy:            string | null
  valence:           string | null
  danceability:      string | null
  acousticness:      string | null
  instrumentalness:  string | null
}
```

### 7.4 PlayEvent (normalised row)

```ts
interface PlayEvent {
  timestamp:    Date
  artist:       string
  track:        string
  durationMs:   number | null
  genre:        string | null
  energy:       number | null   // 0.0–1.0 if present
  valence:      number | null
  danceability: number | null
}
```

### 7.5 Insight

```ts
interface Insight {
  id:       string
  text:     string
  source:   'music' | 'data' | 'combined'
  icon:     string
  priority: number
}
```

---

## 8. Development Phases

### Phase 1 — Foundation *(Week 1–2)*

**Goal:** Backend skeleton + Data (CSV) page fully working end-to-end.

- Initialise Node/TypeScript backend (Express or Hono, `tsx` dev server)
- Set up CORS, session middleware, error handling
- Implement `POST /api/v1/upload` with GENERIC_CSV classifier path
- Column detection logic: date, numeric, categorical, id, text
- Implement all `/api/v1/data/*` routes
- Wire React Data page to live backend — remove all static mock data
- Verify mobile layout end-to-end

### Phase 2 — Music Page *(Week 3–4)*

**Goal:** Music page fully live from Spotify export or listening CSV.

- Add SPOTIFY_EXPORT and LISTENING_CSV classifier paths to upload route
- Implement `.zip` extraction with `adm-zip`
- Implement fuzzy column mapper (ColumnMap detection)
- Implement all `/api/v1/music/*` routes
- Wire React Music page to live backend — remove all static mock data
- Test with a real Spotify export and a Last.fm CSV
- Verify conditional chart rendering (panels hide gracefully when data absent)

### Phase 3 — AI Layer *(Week 5)*

**Goal:** Insight feed + Ask your data working via Claude API.

- Integrate Anthropic SDK
- Build context-compiler: session data → AI-safe summary object
- Implement `GET /api/v1/ask/insights` with session caching
- Implement `POST /api/v1/ask/query` with SSE streaming
- Wire Overview insight feed to live data
- Add `<AskPanel />` to Music and Data pages

### Phase 4 — Polish *(Week 6)*

**Goal:** Production-ready. All pages live. No mock data.

- Overview page cross-file charts wired to real data
- Empty states on all pages (no file loaded)
- Loading skeletons during async fetch
- Animation audit on low-end Android
- File size validation + error handling (>10MB, unrecognised format)
- ENV cleanup, README, deployment (Railway or Render)

---

## 9. Open Questions & Decisions

| # | Question | Options | Status |
|---|---|---|---|
| 1 | HTTP framework: Express 5 vs Hono? | Express (familiar) / Hono (lighter, Cloudflare-ready) | Decide before Phase 1 |
| 2 | Session storage: in-memory Map vs Redis? | In-memory for v1, Redis if multi-process | In-memory for v1 |
| 3 | Support `.zip` upload in v1 or just raw JSON? | Zip is more user-friendly (Spotify ships a zip); raw JSON also accepted | Both — zip preferred |
| 4 | AI model: Claude Sonnet vs Haiku? | Sonnet for insight quality; Haiku for Ask (speed + cost) | Sonnet insights, Haiku Ask |
| 5 | Session persistence across page refresh? | Needs Redis + cookie; in-memory won't survive | Nice-to-have v1.5 |
| 6 | Last.fm / ListenBrainz export explicitly documented in UI? | Yes — mention in empty state copy on Music page | Document in onboarding copy |
| 7 | What happens to the n8n workflow? | Retired for analysis; keep only for automation side effects | Agreed — backend replaces it |

---

*This document is a living spec. Update it as decisions are made. When a phase is complete, mark it done here. The PRD is the source of truth for what Lumina is, what it is not, and what comes next.*
