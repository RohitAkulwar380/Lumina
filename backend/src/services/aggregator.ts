import { PlayEvent } from './parser';

export const getMusicSummary = (events: PlayEvent[]) => {
  if (events.length === 0) return null;
  const uniqueArtists = new Set<string>();
  const uniqueTracks = new Set<string>();
  let totalDurationMs = 0;
  
  let minDate = events[0].timestamp;
  let maxDate = events[0].timestamp;

  for (const ev of events) {
    uniqueArtists.add(ev.artist);
    uniqueTracks.add(`${ev.track}:::${ev.artist}`);
    totalDurationMs += ev.durationMs || 0;
    
    if (ev.timestamp < minDate) minDate = ev.timestamp;
    if (ev.timestamp > maxDate) maxDate = ev.timestamp;
  }

  const dateRange = minDate.getTime() === maxDate.getTime() ? 'Single Day' : `${minDate.toLocaleDateString('en-US', {month: 'short', year:'numeric'})} - ${maxDate.toLocaleDateString('en-US', {month: 'short', year:'numeric'})}`;

  return {
    totalPlays: events.length,
    uniqueArtists: uniqueArtists.size,
    uniqueTracks: uniqueTracks.size,
    totalMinutes: Math.round(totalDurationMs / 60000),
    dateRange
  };
};

export const getTopTracks = (events: PlayEvent[], limit = 10) => {
  const map = new Map<string, { track: string; artist: string; plays: number }>();
  for (const ev of events) {
    const key = `${ev.track}:::${ev.artist}`;
    const existing = map.get(key) || { track: ev.track, artist: ev.artist, plays: 0 };
    existing.plays += 1;
    map.set(key, existing);
  }
  return Array.from(map.values()).sort((a, b) => b.plays - a.plays).slice(0, limit);
};

export const getTopAlbums = (events: PlayEvent[], limit = 8) => {
  const map = new Map<string, { album: string; artist: string; plays: number }>();
  for (const ev of events) {
    if (!ev.album) continue;
    const key = `${ev.album}:::${ev.artist}`;
    const existing = map.get(key) || { album: ev.album, artist: ev.artist, plays: 0 };
    existing.plays += 1;
    map.set(key, existing);
  }
  return Array.from(map.values()).sort((a, b) => b.plays - a.plays).slice(0, limit);
};


export const getTopArtists = (events: PlayEvent[], limit = 8) => {
  const map = new Map<string, number>();
  for (const ev of events) {
    map.set(ev.artist, (map.get(ev.artist) || 0) + 1);
  }
  return Array.from(map.entries()).map(([artist, plays]) => ({ artist, plays })).sort((a, b) => b.plays - a.plays).slice(0, limit);
};

export const getPlatformUsage = (events: PlayEvent[]) => {
  const map = new Map<string, number>();
  for (const ev of events) {
    if (ev.platform) {
      let plat = 'Other';
      const lp = ev.platform.toLowerCase();
      if (lp.includes('ios') || lp.includes('iphone')) plat = 'iOS';
      else if (lp.includes('android')) plat = 'Android';
      else if (lp.includes('mac') || lp.includes('osx')) plat = 'Mac';
      else if (lp.includes('win') || lp.includes('pc')) plat = 'Windows';
      else if (lp.includes('web')) plat = 'Web Player';
      
      map.set(plat, (map.get(plat) || 0) + 1);
    }
  }
  return Array.from(map.entries()).map(([platform, plays]) => ({ platform, plays })).sort((a, b) => b.plays - a.plays).slice(0, 5);
};

export const getTimeline = (events: PlayEvent[]) => {
  const map = new Map<string, number>();
  for (const ev of events) {
    const key = `${ev.timestamp.getFullYear()}-${String(ev.timestamp.getMonth() + 1).padStart(2, '0')}`;
    map.set(key, (map.get(key) || 0) + 1);
  }
  const sortedKeys = Array.from(map.keys()).sort();
  const series = sortedKeys.map(k => map.get(k) || 0);
  
  return { labels: sortedKeys, series };
};

export const getTopGenres = (events: PlayEvent[], limit = 5) => {
  const map = new Map<string, number>();
  for (const ev of events) {
    if (ev.genre) {
      // Handle comma separated genres if any
      const genres = ev.genre.split(',').map(g => g.trim());
      for (const g of genres) {
        if (g && g !== 'null' && g !== 'undefined') {
          map.set(g, (map.get(g) || 0) + 1);
        }
      }
    }
  }
  return Array.from(map.entries())
    .map(([name, plays]) => ({ name, plays }))
    .sort((a, b) => b.plays - a.plays)
    .slice(0, limit);
};
