import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { config } from 'dotenv'
import { sessionStore } from './session'
import { coverArtService } from './services/coverart'
import { parseSpotifyZip, parseCsv, PlayEvent } from './services/parser'
import { getMusicSummary, getTopTracks, getTopArtists, getPlatformUsage, getTimeline, getTopGenres, getTopAlbums } from './services/aggregator'

// Load environment variables
config()

// Create a new Hono app
// [HONO vs EXPRESS]: In Express, you would do `const app = express()`.
// Hono is very similar, but it uses standard Web Request/Response objects under the hood,
// making it much faster and compatible with Edge runtimes (like Cloudflare Workers).
const app = new Hono()

// Middleware
// [HONO vs EXPRESS]: Middleware in Hono uses `app.use()`, just like Express.
app.use('*', cors())
app.use('*', logger())

// Basic route
// [HONO vs EXPRESS]: Route handlers in Hono take a `c` (context) object instead of `req, res`.
// The context `c` contains both the request (`c.req`) and methods to send a response (`c.json`, `c.text`).
// In Express, you'd do: `res.json({ message: 'Hello' })`. In Hono, it's `return c.json({ message: 'Hello' })`.
app.get('/', (c) => {
  return c.json({ message: 'Lumina API is running' })
})

// Example: File Upload Route
// [HONO vs EXPRESS]: In Express, you'd need a library like `multer` to handle `multipart/form-data`.
// Hono has built-in support for parsing form data using standard web APIs.
app.post('/api/v1/upload', async (c) => {
  try {
    const body = await c.req.parseBody()
    const file = body['file']

    if (file && file instanceof File) {
      console.log(`Received file: ${file.name}, size: ${file.size} bytes, type: ${file.type}`)

      const arrayBuffer = await file.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)
      
      let events: PlayEvent[] = []
      let fileType = ''

      if (file.name.endsWith('.zip') || file.type === 'application/zip' || file.type === 'application/x-zip-compressed') {
        events = await parseSpotifyZip(buffer)
        fileType = 'SPOTIFY_EXPORT'
      } else if (file.name.endsWith('.csv') || file.type === 'text/csv') {
        events = await parseCsv(buffer)
        fileType = 'LISTENING_CSV'
      } else {
        return c.json({ success: false, error: 'Unsupported file format' }, 400)
      }

      if (events.length === 0) {
        return c.json({ success: false, error: 'No valid streaming events found in file' }, 400)
      }

      console.log(`Parsed ${events.length} play events successfully.`);

      const hasPlatform = events.some(e => e.platform !== null);
      const hasGenre = events.some(e => e.genre !== null);

      const schema = { hasPlatform, hasGenre };

      // Store events in session
      const sessionId = 'session-' + Date.now()
      await sessionStore.set(sessionId, { events, schema, fileType, fileName: file.name }, 3600) // 1 hr TTL

      return c.json({ 
        success: true, 
        message: 'File parsed successfully', 
        sessionId, 
        fileName: file.name,
        fileType,
        schema,
        eventCount: events.length
      })
    }

    return c.json({ success: false, error: 'No file provided' }, 400)
  } catch (error: any) {
    console.error('Upload Error:', error);
    return c.json({ success: false, error: 'Failed to upload: ' + error.message }, 500)
  }
})

// === Session Management Endpoints ===

app.get('/api/v1/session/status', async (c) => {
  const sessionId = c.req.query('sessionId')
  if (!sessionId) return c.json({ active: false })
  
  const session = await sessionStore.get(sessionId)
  if (!session) return c.json({ active: false })

  return c.json({
    active: true,
    fileName: session.fileName || null,
    fileType: session.fileType || null,
    schema: session.schema || null
  })
})

app.delete('/api/v1/session', async (c) => {
  const sessionId = c.req.query('sessionId')
  if (!sessionId) return c.json({ success: false, error: 'Missing sessionId' }, 400)
  
  await sessionStore.delete(sessionId)
  return c.json({ success: true })
})

// === Music Data Endpoints ===

app.get('/api/v1/music/summary', async (c) => {
  const sessionId = c.req.query('sessionId')
  if (!sessionId) return c.json({ error: 'Missing sessionId' }, 400)
  
  const session = await sessionStore.get(sessionId)
  if (!session || !session.events) return c.json({ error: 'Session expired or invalid' }, 404)

  const summary = getMusicSummary(session.events)
  return c.json({ summary })
})

app.get('/api/v1/music/albums', async (c) => {
  const sessionId = c.req.query('sessionId')
  if (!sessionId) return c.json({ error: 'Missing sessionId' }, 400)
  
  const session = await sessionStore.get(sessionId)
  if (!session || !session.events) return c.json({ error: 'Session expired' }, 404)

  const albums = getTopAlbums(session.events)
  return c.json({ albums })
})

app.get('/api/v1/music/top-tracks', async (c) => {
  const sessionId = c.req.query('sessionId')
  if (!sessionId) return c.json({ error: 'Missing sessionId' }, 400)
  
  const session = await sessionStore.get(sessionId)
  if (!session || !session.events) return c.json({ error: 'Session expired or invalid' }, 404)

  const tracks = getTopTracks(session.events)
  return c.json({ tracks })
})

app.get('/api/v1/music/top-artists', async (c) => {
  const sessionId = c.req.query('sessionId')
  if (!sessionId) return c.json({ error: 'Missing sessionId' }, 400)
  
  const session = await sessionStore.get(sessionId)
  if (!session || !session.events) return c.json({ error: 'Session expired or invalid' }, 404)

  const artists = getTopArtists(session.events)
  return c.json({ artists })
})

app.get('/api/v1/music/timeline', async (c) => {
  const sessionId = c.req.query('sessionId')
  if (!sessionId) return c.json({ error: 'Missing sessionId' }, 400)
  
  const session = await sessionStore.get(sessionId)
  if (!session || !session.events) return c.json({ error: 'Session expired or invalid' }, 404)

  const timeline = getTimeline(session.events)
  return c.json(timeline) // returns { labels, series }
})

app.get('/api/v1/music/genres', async (c) => {
  const sessionId = c.req.query('sessionId')
  if (!sessionId) return c.json({ error: 'Missing sessionId' }, 400)
  
  const session = await sessionStore.get(sessionId)
  if (!session || !session.events) return c.json({ error: 'Session expired' }, 404)

  const genres = getTopGenres(session.events)
  return c.json({ genres })
})

app.get('/api/v1/music/platform', async (c) => {
  const sessionId = c.req.query('sessionId')
  if (!sessionId) return c.json({ error: 'Missing sessionId' }, 400)
  
  const session = await sessionStore.get(sessionId)
  if (!session || !session.events) return c.json({ error: 'Session expired or invalid' }, 404)

  const platform = getPlatformUsage(session.events)
  return c.json({ platform })
})

app.get('/api/v1/music/preview', async (c) => {
  const sessionId = c.req.query('sessionId')
  if (!sessionId) return c.json({ error: 'Missing sessionId' }, 400)
  
  const session = await sessionStore.get(sessionId)
  if (!session || !session.events) return c.json({ error: 'Session expired or invalid' }, 404)

  const preview = session.events.slice(0, 10)
  return c.json({ preview })
})

// === Cover Art & Proxy ===

app.get('/api/v1/cover', async (c) => {
  const artist = c.req.query('artist')
  const track = c.req.query('track')
  const album = c.req.query('album')
  const type = (c.req.query('type') as 'song' | 'album') || (album ? 'album' : 'song')
  const term = track || album
  
  if (!artist || !term) return c.json({ error: 'Missing artist or term' }, 400)
  
  const url = await coverArtService.getCoverArt(artist, term, type)
  return c.json({ url })
})

app.get('/api/v1/proxy-image', async (c) => {
  const url = c.req.query('url');
  if (!url) return c.text('Missing URL', 400);

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch image');
    
    const buffer = await res.arrayBuffer();
    
    c.header('Content-Type', res.headers.get('content-type') || 'image/jpeg');
    c.header('Cache-Control', 'public, max-age=31536000');
    // Allow CORS explicitly so canvas can read it
    c.header('Access-Control-Allow-Origin', '*');
    
    return c.body(buffer);
  } catch (err) {
    return c.text('Error proxying image', 500);
  }
})

const port = process.env.PORT ? parseInt(process.env.PORT) : 3000
console.log(`Server is running on port ${port}`)

// Start the server
// [HONO vs EXPRESS]: In Express, you'd use `app.listen(port)`. 
// Because Hono is runtime-agnostic, we use the specific Node.js adapter `@hono/node-server` to run it locally.
serve({
  fetch: app.fetch,
  port
})
