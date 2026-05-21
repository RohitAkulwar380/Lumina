export class CoverArtService {
  private cache = new Map<string, string | null>();

  async getCoverArt(artist: string, term: string, type: 'song' | 'album' = 'song'): Promise<string | null> {
    const key = `${type}-${artist}-${term}`.toLowerCase();
    
    if (this.cache.has(key)) {
      return this.cache.get(key) || null;
    }

    const cleanTerm = term.replace(/\s*[\(\[].*(?:deluxe|remaster|edition|version|single|expanded|anniversary).*[\)\]]/gi, '')
                          .replace(/\s*-\s*(?:deluxe|remaster|edition|version|single|expanded|anniversary).*/gi, '')
                          .trim();

    // Try cleaned version first, then original if different
    const attempts = [cleanTerm];
    if (term !== cleanTerm) attempts.push(term);

    for (const searchQueryTerm of attempts) {
      try {
        const query = encodeURIComponent(`${artist} ${searchQueryTerm}`);
        // Add explicit=yes to ensure we find explicit albums (like Quadeca's)
        const itunesUrl = `https://itunes.apple.com/search?term=${query}&entity=${type}&limit=25&explicit=yes`;
        
        const res = await fetch(itunesUrl);
        if (!res.ok) continue;
        
        const data = await res.json() as any;
        
        if (!data.results || data.results.length === 0) continue;

        // Find first result that matches the artist
        const result = data.results.find((r: any) => {
          const resultArtist = (r.artistName || '').toLowerCase();
          const targetArtist = artist.toLowerCase();
          
          // Looser match for artists
          return resultArtist.includes(targetArtist) || 
                 targetArtist.includes(resultArtist) ||
                 targetArtist.split(/[,&]/).some(a => resultArtist.includes(a.trim()));
        });

        if (result) {
          let coverUrl = result.artworkUrl100;
          if (coverUrl) {
            coverUrl = coverUrl.replace('100x100bb', '250x250bb');
            this.cache.set(key, coverUrl);
            return coverUrl;
          }
        }
      } catch (error) {
        console.error(`Search attempt failed for ${searchQueryTerm}`);
      }
    }

    return null;
  }
}

export const coverArtService = new CoverArtService();
