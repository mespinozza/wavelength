import { Track } from '../types';
import { MusicService } from './musicService';

export class ShuffleService {
  // Real Shuffle: True random, no repeats until all songs are played
  static realShuffle(tracks: Track[], playedTracks: Set<string> = new Set()): Track[] {
    // Get unplayed tracks
    const unplayedTracks = tracks.filter(track => !playedTracks.has(track.id));
    
    // If all tracks have been played, reset and use all tracks
    const shuffleTracks = unplayedTracks.length > 0 ? unplayedTracks : tracks;
    
    // Fisher-Yates shuffle algorithm
    const shuffled = [...shuffleTracks];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    
    return shuffled;
  }

  // Shuffle by Song: Start with seed song, bias toward similar tracks
  static shuffleBySong(tracks: Track[], seedTrack: Track, playedTracks: Set<string> = new Set()): Track[] {
    const unplayedTracks = tracks.filter(track => 
      !playedTracks.has(track.id) && track.id !== seedTrack.id
    );
    
    if (unplayedTracks.length === 0) {
      return this.realShuffle(tracks, new Set()); // Fallback to real shuffle
    }

    // Calculate similarity scores for all unplayed tracks
    const scoredTracks = unplayedTracks.map(track => ({
      track,
      similarity: MusicService.calculateTrackSimilarity(seedTrack, track),
      randomFactor: Math.random() * 0.3, // Add some randomness
    }));

    // Sort by combined score (similarity + randomness)
    scoredTracks.sort((a, b) => {
      const scoreA = a.similarity + a.randomFactor;
      const scoreB = b.similarity + b.randomFactor;
      return scoreB - scoreA;
    });

    // Use weighted selection for more variety
    const shuffledQueue: Track[] = [];
    const remaining = [...scoredTracks];

    while (remaining.length > 0) {
      const selected = this.weightedSelection(remaining);
      shuffledQueue.push(selected.track);
      
      // Remove selected track
      const index = remaining.findIndex(item => item.track.id === selected.track.id);
      remaining.splice(index, 1);
    }

    return shuffledQueue;
  }

  // Shuffle by Vibe: Bias toward tracks matching the selected vibe
  static shuffleByVibe(tracks: Track[], selectedVibe: string, playedTracks: Set<string> = new Set()): Track[] {
    const unplayedTracks = tracks.filter(track => !playedTracks.has(track.id));
    
    if (unplayedTracks.length === 0) {
      return this.realShuffle(tracks, new Set()); // Fallback to real shuffle
    }

    // Categorize tracks by vibe compatibility
    const vibeCategories = {
      perfectMatch: [] as Track[],
      goodMatch: [] as Track[],
      okayMatch: [] as Track[],
      noMatch: [] as Track[],
    };

    unplayedTracks.forEach(track => {
      const trackVibes = MusicService.detectTrackVibe(track);
      
      if (trackVibes.includes(selectedVibe)) {
        vibeCategories.perfectMatch.push(track);
      } else if (this.hasVibeCompatibility(trackVibes, selectedVibe)) {
        vibeCategories.goodMatch.push(track);
      } else if (trackVibes.length > 0) {
        vibeCategories.okayMatch.push(track);
      } else {
        vibeCategories.noMatch.push(track);
      }
    });

    // Create weighted playlist with occasional off-vibe tracks for variety
    const shuffledQueue: Track[] = [];
    
    // Weights for different categories (higher = more likely to be selected)
    const weights = {
      perfectMatch: 0.5,   // 50% of the time
      goodMatch: 0.25,     // 25% of the time
      okayMatch: 0.15,     // 15% of the time
      noMatch: 0.1,        // 10% of the time (for variety)
    };

    // Create a pool with weighted distribution
    const weightedPool: Track[] = [];
    
    Object.entries(vibeCategories).forEach(([category, categoryTracks]) => {
      const weight = weights[category as keyof typeof weights];
      const count = Math.floor(categoryTracks.length * weight * 4); // Multiply for better distribution
      
      for (let i = 0; i < count; i++) {
        const randomTrack = categoryTracks[Math.floor(Math.random() * categoryTracks.length)];
        if (randomTrack) weightedPool.push(randomTrack);
      }
    });

    // Shuffle the weighted pool
    const shuffledPool = this.realShuffle(weightedPool);
    
    // Remove duplicates while preserving weighted order
    const seen = new Set<string>();
    shuffledPool.forEach(track => {
      if (!seen.has(track.id)) {
        shuffledQueue.push(track);
        seen.add(track.id);
      }
    });

    // Add any remaining tracks that weren't included
    unplayedTracks.forEach(track => {
      if (!seen.has(track.id)) {
        shuffledQueue.push(track);
      }
    });

    return shuffledQueue;
  }

  // Get next track using the current shuffle mode
  static getNextTrack(
    tracks: Track[], 
    currentTrack: Track | null, 
    shuffleMode: 'real' | 'song' | 'vibe',
    vibeLabel?: string,
    playedTracks: Set<string> = new Set()
  ): Track | null {
    if (tracks.length === 0) return null;

    let shuffledTracks: Track[];

    switch (shuffleMode) {
      case 'real':
        shuffledTracks = this.realShuffle(tracks, playedTracks);
        break;
        
      case 'song':
        if (!currentTrack) {
          // If no current track, start with random track
          shuffledTracks = this.realShuffle(tracks, playedTracks);
        } else {
          shuffledTracks = this.shuffleBySong(tracks, currentTrack, playedTracks);
        }
        break;
        
      case 'vibe':
        if (!vibeLabel) {
          // Fallback to real shuffle if no vibe selected
          shuffledTracks = this.realShuffle(tracks, playedTracks);
        } else {
          shuffledTracks = this.shuffleByVibe(tracks, vibeLabel, playedTracks);
        }
        break;
        
      default:
        shuffledTracks = this.realShuffle(tracks, playedTracks);
    }

    return shuffledTracks.length > 0 ? shuffledTracks[0] : null;
  }

  // Helper: Weighted selection from scored tracks
  private static weightedSelection(scoredTracks: Array<{ track: Track; similarity: number; randomFactor: number }>): { track: Track; similarity: number; randomFactor: number } {
    // Create cumulative weight array
    const weights: number[] = [];
    let totalWeight = 0;

    scoredTracks.forEach((item, index) => {
      const weight = (item.similarity + item.randomFactor + 0.1); // Ensure minimum weight
      totalWeight += weight;
      weights[index] = totalWeight;
    });

    // Select random point
    const random = Math.random() * totalWeight;

    // Find selected item
    for (let i = 0; i < weights.length; i++) {
      if (random <= weights[i]) {
        return scoredTracks[i];
      }
    }

    // Fallback to last item
    return scoredTracks[scoredTracks.length - 1];
  }

  // Helper: Check if track vibes are compatible with selected vibe
  private static hasVibeCompatibility(trackVibes: string[], selectedVibe: string): boolean {
    const compatibility: { [key: string]: string[] } = {
      'Late Night Ride': ['Focus Flow', 'Heartbreak Mode'],
      'Head-Bumping': ['Sunny Day'],
      'Focus Flow': ['Late Night Ride'],
      'Sunny Day': ['Head-Bumping'],
      'Heartbreak Mode': ['Late Night Ride', 'Focus Flow'],
    };

    const compatibleVibes = compatibility[selectedVibe] || [];
    return trackVibes.some(vibe => compatibleVibes.includes(vibe));
  }

  // Generate a dynamic queue based on current context
  static generateDynamicQueue(
    tracks: Track[], 
    shuffleMode: 'real' | 'song' | 'vibe',
    currentTrack?: Track,
    vibeLabel?: string,
    queueLength: number = 10,
    playedTracks: Set<string> = new Set()
  ): Track[] {
    const queue: Track[] = [];
    const tempPlayedTracks = new Set(playedTracks);
    let seedTrack = currentTrack;

    for (let i = 0; i < queueLength; i++) {
      const nextTrack = this.getNextTrack(
        tracks, 
        seedTrack, 
        shuffleMode, 
        vibeLabel, 
        tempPlayedTracks
      );

      if (!nextTrack) break;

      queue.push(nextTrack);
      tempPlayedTracks.add(nextTrack.id);
      
      // Update seed track for song-based shuffle
      if (shuffleMode === 'song') {
        seedTrack = nextTrack;
      }
    }

    return queue;
  }

  // Reset played tracks (for when all songs have been played)
  static resetPlayedTracks(): Set<string> {
    return new Set();
  }

  // Get vibe recommendations based on current time/context
  static getContextualVibeRecommendations(): string[] {
    const hour = new Date().getHours();
    
    if (hour >= 22 || hour <= 5) {
      return ['Late Night Ride', 'Focus Flow', 'Heartbreak Mode'];
    } else if (hour >= 6 && hour <= 11) {
      return ['Sunny Day', 'Head-Bumping', 'Focus Flow'];
    } else if (hour >= 12 && hour <= 17) {
      return ['Head-Bumping', 'Sunny Day', 'Focus Flow'];
    } else {
      return ['Focus Flow', 'Late Night Ride', 'Sunny Day'];
    }
  }

  // Analyze playlist and suggest best shuffle mode
  static suggestShuffleMode(tracks: Track[]): {
    mode: 'real' | 'song' | 'vibe';
    reason: string;
    confidence: number;
  } {
    if (tracks.length === 0) {
      return { mode: 'real', reason: 'No tracks available', confidence: 1 };
    }

    // Analyze track diversity
    const genres = new Set(tracks.map(track => track.genre).filter(Boolean));
    const artists = new Set(tracks.map(track => track.artist));
    const vibes = new Set(tracks.flatMap(track => MusicService.detectTrackVibe(track)));

    const genreDiversity = genres.size / tracks.length;
    const artistDiversity = artists.size / tracks.length;
    const vibeDiversity = vibes.size / tracks.length;

    // High diversity suggests real shuffle
    if (genreDiversity > 0.7 && artistDiversity > 0.8) {
      return {
        mode: 'real',
        reason: 'High diversity playlist works best with random shuffle',
        confidence: 0.8
      };
    }

    // Strong vibe consistency suggests vibe shuffle
    if (vibeDiversity < 0.3 && vibes.size > 0) {
      const dominantVibe = Array.from(vibes)[0];
      return {
        mode: 'vibe',
        reason: `Playlist has strong ${dominantVibe} theme`,
        confidence: 0.9
      };
    }

    // Medium diversity with similar genres suggests song shuffle
    if (genreDiversity < 0.5 && genreDiversity > 0.2) {
      return {
        mode: 'song',
        reason: 'Similar tracks will flow well together',
        confidence: 0.7
      };
    }

    // Default to real shuffle
    return {
      mode: 'real',
      reason: 'Balanced playlist suitable for random play',
      confidence: 0.6
    };
  }
}
