import { Track } from '../types';

export interface SearchResult {
  tracks: Track[];
  totalResults: number;
  nextPageToken?: string;
}

export class SoundCloudService {
  private static clientId = process.env.EXPO_PUBLIC_SOUNDCLOUD_CLIENT_ID || '';
  private static baseUrl = 'https://api.soundcloud.com';

  static async searchTracks(query: string, limit: number = 20, offset: number = 0): Promise<SearchResult> {
    try {
      const url = `${this.baseUrl}/tracks?q=${encodeURIComponent(query)}&client_id=${this.clientId}&limit=${limit}&offset=${offset}&linked_partitioning=1`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`SoundCloud API error: ${response.status}`);
      }
      
      const data = await response.json();
      
      const tracks: Track[] = data.collection.map((item: any) => ({
        id: item.id.toString(),
        source: 'soundcloud' as const,
        title: item.title,
        artist: item.user.username,
        artworkUrl: item.artwork_url?.replace('large', 't500x500') || undefined,
        duration: Math.floor(item.duration / 1000), // Convert to seconds
        streamUrl: item.stream_url ? `${item.stream_url}?client_id=${this.clientId}` : '',
        tags: item.tag_list?.split(' ').filter((tag: string) => tag.length > 0) || [],
        genre: item.genre || undefined,
        bpm: item.bpm || undefined,
      }));
      
      return {
        tracks: tracks.filter(track => track.streamUrl), // Only include streamable tracks
        totalResults: data.total_results || tracks.length,
        nextPageToken: data.next_href ? data.next_href.split('offset=')[1]?.split('&')[0] : undefined,
      };
    } catch (error) {
      console.error('SoundCloud search error:', error);
      return { tracks: [], totalResults: 0 };
    }
  }

  static async getTrack(trackId: string): Promise<Track | null> {
    try {
      const url = `${this.baseUrl}/tracks/${trackId}?client_id=${this.clientId}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`SoundCloud API error: ${response.status}`);
      }
      
      const item = await response.json();
      
      return {
        id: item.id.toString(),
        source: 'soundcloud',
        title: item.title,
        artist: item.user.username,
        artworkUrl: item.artwork_url?.replace('large', 't500x500') || undefined,
        duration: Math.floor(item.duration / 1000),
        streamUrl: item.stream_url ? `${item.stream_url}?client_id=${this.clientId}` : '',
        tags: item.tag_list?.split(' ').filter((tag: string) => tag.length > 0) || [],
        genre: item.genre || undefined,
        bpm: item.bpm || undefined,
      };
    } catch (error) {
      console.error('SoundCloud get track error:', error);
      return null;
    }
  }

  static async getPopularTracks(genre?: string, limit: number = 20): Promise<Track[]> {
    try {
      let url = `${this.baseUrl}/tracks?client_id=${this.clientId}&limit=${limit}&order=hotness`;
      if (genre) {
        url += `&genres=${encodeURIComponent(genre)}`;
      }
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`SoundCloud API error: ${response.status}`);
      }
      
      const data = await response.json();
      
      return data.map((item: any) => ({
        id: item.id.toString(),
        source: 'soundcloud' as const,
        title: item.title,
        artist: item.user.username,
        artworkUrl: item.artwork_url?.replace('large', 't500x500') || undefined,
        duration: Math.floor(item.duration / 1000),
        streamUrl: item.stream_url ? `${item.stream_url}?client_id=${this.clientId}` : '',
        tags: item.tag_list?.split(' ').filter((tag: string) => tag.length > 0) || [],
        genre: item.genre || undefined,
        bpm: item.bpm || undefined,
      })).filter((track: Track) => track.streamUrl);
    } catch (error) {
      console.error('SoundCloud popular tracks error:', error);
      return [];
    }
  }
}

export class AudiusService {
  private static baseUrl = 'https://discoveryprovider.audius.co';

  static async searchTracks(query: string, limit: number = 20, offset: number = 0): Promise<SearchResult> {
    try {
      const url = `${this.baseUrl}/v1/tracks/search?query=${encodeURIComponent(query)}&limit=${limit}&offset=${offset}`;
      console.log('🎵 Audius API call:', url);
      
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Wavelength/1.0'
        },
      });
      
      if (!response.ok) {
        throw new Error(`Audius API error: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('🎵 Audius API response:', data);
      
      if (!data.data) {
        console.log('🎵 No data in response');
        return { tracks: [], totalResults: 0 };
      }
      
      const tracks: Track[] = data.data.map((item: any) => ({
        id: item.id,
        source: 'audius' as const,
        title: item.title,
        artist: item.user?.name || 'Unknown Artist',
        artworkUrl: item.artwork ? item.artwork['480x480'] || item.artwork['150x150'] : undefined,
        duration: item.duration || 0,
        streamUrl: `${this.baseUrl}/v1/tracks/${item.id}/stream`,
        tags: item.tags?.split(',').map((tag: string) => tag.trim()) || [],
        genre: item.genre || undefined,
        bpm: item.bpm || undefined,
        isStreamable: item.is_streamable !== false
      }));
      
      return {
        tracks: tracks.filter(track => track.isStreamable),
        totalResults: tracks.length,
        nextPageToken: tracks.length === limit ? (offset + limit).toString() : undefined,
      };
    } catch (error) {
      console.error('🎵 Audius search error:', error);
      return { tracks: [], totalResults: 0 };
    }
  }

  static async getTrack(trackId: string): Promise<Track | null> {
    try {
      const url = `${this.baseUrl}/v1/tracks/${trackId}`;
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Wavelength/1.0'
        },
      });
      
      if (!response.ok) {
        throw new Error(`Audius API error: ${response.status}`);
      }
      
      const data = await response.json();
      const item = data.data;
      
      if (!item) {
        return null;
      }
      
      return {
        id: item.id,
        source: 'audius',
        title: item.title,
        artist: item.user?.name || 'Unknown Artist',
        artworkUrl: item.artwork ? item.artwork['480x480'] || item.artwork['150x150'] : undefined,
        duration: item.duration || 0,
        streamUrl: `${this.baseUrl}/v1/tracks/${item.id}/stream`,
        tags: item.tags?.split(',').map((tag: string) => tag.trim()) || [],
        genre: item.genre || undefined,
        bpm: item.bpm || undefined,
        isStreamable: item.is_streamable !== false
      };
    } catch (error) {
      console.error('Audius get track error:', error);
      return null;
    }
  }

  static async getTrendingTracks(genre?: string, limit: number = 20): Promise<Track[]> {
    try {
      let url = `${this.baseUrl}/v1/tracks/trending?limit=${limit}&time=week`;
      if (genre) {
        url += `&genre=${encodeURIComponent(genre)}`;
      }
      
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Wavelength/1.0'
        },
      });
      
      if (!response.ok) {
        throw new Error(`Audius API error: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (!data.data) {
        return [];
      }
      
      return data.data.map((item: any) => ({
        id: item.id,
        source: 'audius' as const,
        title: item.title,
        artist: item.user?.name || 'Unknown Artist',
        artworkUrl: item.artwork ? item.artwork['480x480'] || item.artwork['150x150'] : undefined,
        duration: item.duration || 0,
        streamUrl: `${this.baseUrl}/v1/tracks/${item.id}/stream`,
        tags: item.tags?.split(',').map((tag: string) => tag.trim()) || [],
        genre: item.genre || undefined,
        bpm: item.bpm || undefined,
        isStreamable: item.is_streamable !== false
      })).filter((track: Track) => track.isStreamable);
    } catch (error) {
      console.error('Audius trending tracks error:', error);
      return [];
    }
  }

  static async getFeaturedPlaylists(limit: number = 10): Promise<any[]> {
    try {
      const url = `${this.baseUrl}/v1/playlists/trending?limit=${limit}&time=week`;
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Wavelength/1.0'
        },
      });
      
      if (!response.ok) {
        throw new Error(`Audius API error: ${response.status}`);
      }
      
      const data = await response.json();
      return data.data || [];
    } catch (error) {
      console.error('Audius featured playlists error:', error);
      return [];
    }
  }
}

export class MusicService {
  static async searchTracks(query: string, limit: number = 20, offset: number = 0): Promise<SearchResult> {
    try {
      // Search both services in parallel
      const [soundcloudResults, audiusResults] = await Promise.all([
        SoundCloudService.searchTracks(query, Math.ceil(limit / 2), Math.ceil(offset / 2)),
        AudiusService.searchTracks(query, Math.ceil(limit / 2), Math.ceil(offset / 2))
      ]);

      // Combine and deduplicate results
      const allTracks = [...soundcloudResults.tracks, ...audiusResults.tracks];
      const uniqueTracks = this.deduplicateTracks(allTracks);
      
      // Sort by relevance (you can implement a more sophisticated algorithm)
      const sortedTracks = uniqueTracks.sort((a, b) => {
        const aScore = this.calculateRelevanceScore(a, query);
        const bScore = this.calculateRelevanceScore(b, query);
        return bScore - aScore;
      });

      return {
        tracks: sortedTracks.slice(0, limit),
        totalResults: soundcloudResults.totalResults + audiusResults.totalResults,
        nextPageToken: sortedTracks.length > limit ? (offset + limit).toString() : undefined,
      };
    } catch (error) {
      console.error('Music search error:', error);
      return { tracks: [], totalResults: 0 };
    }
  }

  static async getTrack(trackId: string, source: 'soundcloud' | 'audius'): Promise<Track | null> {
    try {
      if (source === 'soundcloud') {
        return await SoundCloudService.getTrack(trackId);
      } else {
        return await AudiusService.getTrack(trackId);
      }
    } catch (error) {
      console.error('Get track error:', error);
      return null;
    }
  }

  static async getPopularTracks(genre?: string, limit: number = 20): Promise<Track[]> {
    try {
      // Get popular tracks from both services
      const [soundcloudTracks, audiusTracks] = await Promise.all([
        SoundCloudService.getPopularTracks(genre, Math.ceil(limit / 2)),
        AudiusService.getTrendingTracks(genre, Math.ceil(limit / 2))
      ]);

      // Combine and shuffle for variety
      const allTracks = [...soundcloudTracks, ...audiusTracks];
      const uniqueTracks = this.deduplicateTracks(allTracks);
      
      return this.shuffleArray(uniqueTracks).slice(0, limit);
    } catch (error) {
      console.error('Get popular tracks error:', error);
      return [];
    }
  }

  // Helper methods
  private static deduplicateTracks(tracks: Track[]): Track[] {
    const seen = new Set<string>();
    return tracks.filter(track => {
      const key = `${track.title.toLowerCase()}-${track.artist.toLowerCase()}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  private static calculateRelevanceScore(track: Track, query: string): number {
    const queryLower = query.toLowerCase();
    let score = 0;

    // Title match
    if (track.title.toLowerCase().includes(queryLower)) {
      score += 10;
    }

    // Artist match
    if (track.artist.toLowerCase().includes(queryLower)) {
      score += 8;
    }

    // Tag match
    const matchingTags = track.tags?.filter(tag => 
      tag.toLowerCase().includes(queryLower)
    ).length || 0;
    score += matchingTags * 2;

    // Genre match
    if (track.genre?.toLowerCase().includes(queryLower)) {
      score += 5;
    }

    return score;
  }

  private static shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  // Vibe detection for shuffle algorithms
  static detectTrackVibe(track: Track): string[] {
    const vibes: string[] = [];
    const title = track.title.toLowerCase();
    const genre = track.genre?.toLowerCase() || '';
    const tags = track.tags?.map(tag => tag.toLowerCase()) || [];

    // Late Night Ride
    if (
      genre.includes('chill') ||
      genre.includes('ambient') ||
      tags.some(tag => ['night', 'chill', 'drive', 'midnight'].includes(tag)) ||
      title.includes('night')
    ) {
      vibes.push('Late Night Ride');
    }

    // Head-Bumping
    if (
      genre.includes('hip hop') ||
      genre.includes('rap') ||
      genre.includes('trap') ||
      tags.some(tag => ['bass', 'beat', 'banger', 'hard'].includes(tag)) ||
      (track.bpm && track.bpm > 120)
    ) {
      vibes.push('Head-Bumping');
    }

    // Focus Flow
    if (
      genre.includes('lo-fi') ||
      genre.includes('study') ||
      genre.includes('instrumental') ||
      tags.some(tag => ['focus', 'study', 'work', 'concentration'].includes(tag))
    ) {
      vibes.push('Focus Flow');
    }

    // Sunny Day
    if (
      genre.includes('pop') ||
      genre.includes('indie') ||
      genre.includes('upbeat') ||
      tags.some(tag => ['summer', 'happy', 'upbeat', 'sunshine'].includes(tag)) ||
      title.includes('sun')
    ) {
      vibes.push('Sunny Day');
    }

    // Heartbreak Mode
    if (
      genre.includes('sad') ||
      genre.includes('emo') ||
      tags.some(tag => ['sad', 'heartbreak', 'emotional', 'melancholy'].includes(tag)) ||
      title.includes('heart') ||
      title.includes('love') ||
      title.includes('break')
    ) {
      vibes.push('Heartbreak Mode');
    }

    return vibes.length > 0 ? vibes : ['Sunny Day']; // Default vibe
  }

  // Calculate track similarity for Shuffle by Song
  static calculateTrackSimilarity(track1: Track, track2: Track): number {
    let similarity = 0;

    // Genre similarity
    if (track1.genre && track2.genre && track1.genre === track2.genre) {
      similarity += 0.3;
    }

    // BPM similarity
    if (track1.bpm && track2.bpm) {
      const bpmDiff = Math.abs(track1.bpm - track2.bpm);
      if (bpmDiff <= 10) similarity += 0.2;
      else if (bpmDiff <= 20) similarity += 0.1;
    }

    // Tag overlap
    if (track1.tags && track2.tags) {
      const commonTags = track1.tags.filter(tag => 
        track2.tags!.includes(tag)
      ).length;
      const totalTags = new Set([...track1.tags, ...track2.tags]).size;
      similarity += (commonTags / totalTags) * 0.3;
    }

    // Artist similarity (same artist gets bonus)
    if (track1.artist === track2.artist) {
      similarity += 0.2;
    }

    return Math.min(similarity, 1); // Cap at 1
  }
}
