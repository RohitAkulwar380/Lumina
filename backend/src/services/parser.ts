import AdmZip from 'adm-zip';
import { parse as csvParse } from 'csv-parse/sync';

export interface PlayEvent {
  timestamp: Date;
  artist: string;
  track: string;
  album: string | null;
  durationMs: number | null;
  genre: string | null;
  platform: string | null;
}

export const parseSpotifyZip = async (buffer: Buffer): Promise<PlayEvent[]> => {
  const zip = new AdmZip(buffer);
  const zipEntries = zip.getEntries();
  const events: PlayEvent[] = [];

  for (const entry of zipEntries) {
    // Basic detection for Spotify history JSONs
    if (entry.entryName.match(/StreamingHistory.*\.json$/i) || entry.entryName.match(/endsong.*\.json$/i)) {
      const jsonStr = entry.getData().toString('utf8');
      try {
        const data = JSON.parse(jsonStr);
        if (Array.isArray(data)) {
          for (const item of data) {
            // Extended streaming history vs Standard streaming history
            const artist = item.artistName || item.master_metadata_album_artist_name;
            const track = item.trackName || item.master_metadata_track_name;
            const album = item.albumName || item.master_metadata_album_album_name;
            const timestamp = item.endTime || item.ts;
            const msPlayed = item.msPlayed || item.ms_played;
            const platform = item.platform || null;

            if (artist && track && timestamp) {
              events.push({
                timestamp: new Date(timestamp),
                artist,
                track,
                album: album || null,
                durationMs: msPlayed ? parseInt(msPlayed) : null,
                genre: null, // Spotify exports do not include genre
                platform: platform,
              });
            }
          }
        }
      } catch (e) {
        console.warn(`Failed to parse ${entry.entryName}`);
      }
    }
  }

  return events;
};

export const parseCsv = async (buffer: Buffer): Promise<PlayEvent[]> => {
  const csvText = buffer.toString('utf8');
  const records = csvParse(csvText, {
    columns: true,
    skip_empty_lines: true,
    relax_column_count: true,
    relax_quotes: true,
    escape: '\\'
  }) as any[];
  
  const events: PlayEvent[] = [];

  for (const record of records) {
    const getVal = (exactMatches: string[], partialMatches: string[], exclude: string[] = []) => {
      const keys = Object.keys(record);
      // Prioritize exact matches (case-insensitive)
      for (const key of keys) {
        const lowerKey = key.toLowerCase().trim();
        if (exclude.some(e => lowerKey.includes(e))) continue;
        if (exactMatches.some(k => lowerKey === k)) return record[key];
      }
      // Then partial matches
      for (const key of keys) {
        const lowerKey = key.toLowerCase().trim();
        if (exclude.some(e => lowerKey.includes(e))) continue;
        if (partialMatches.some(k => lowerKey.includes(k))) return record[key];
      }
      return null;
    };

    const artist = getVal(['artist name', 'artist', 'artist name(s)'], ['artist', 'creator'], ['uri', 'url', 'id']);
    const track = getVal(['track name', 'track', 'song name', 'song', 'title'], ['track', 'song', 'title'], ['uri', 'url', 'id']);
    const album = getVal(['album name', 'album'], ['album']);
    const timestampRaw = getVal(['added at', 'played at', 'date', 'time', 'timestamp', 'ts'], ['added', 'played', 'date', 'time']);
    const duration = getVal(['duration (ms)', 'duration_ms', 'ms_played', 'ms', 'duration'], ['ms', 'duration']);
    const genre = getVal(['genres', 'genre'], ['genre']);
    const platform = getVal(['platform', 'source'], ['platform']);

    if (artist && track && timestampRaw) {
      let parsedDate = new Date(timestampRaw);
      
      // Fallback for European DD/MM/YYYY or YYYY-MM-DD strings that parse weirdly
      if (isNaN(parsedDate.getTime()) && typeof timestampRaw === 'string') {
        const parts = timestampRaw.split('/');
        if (parts.length === 3) {
          const p0 = parseInt(parts[0]);
          const p1 = parseInt(parts[1]);
          const p2 = parseInt(parts[2]);
          if (p2 > 2000) {
            // If first part is > 12, it must be DD/MM/YYYY
            if (p0 > 12) parsedDate = new Date(p2, p1 - 1, p0);
            else parsedDate = new Date(p2, p0 - 1, p1); // MM/DD/YYYY
          }
        }
      }

      // Spotify didn't exist in 1900. Ignore invalid dates.
      if (!isNaN(parsedDate.getTime()) && parsedDate.getFullYear() > 2000) {
        events.push({
          timestamp: parsedDate,
          artist,
          track,
          album: album || null,
          durationMs: duration ? parseInt(duration) : null,
          genre: genre || null,
          platform: platform || null
        });
      }
    }
  }

  return events;
};
