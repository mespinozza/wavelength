import { create } from 'zustand';
import { Track } from '../types';
import { AudioService } from '../services/audioService';

interface PlayerState {
  currentTrack: Track | null;
  queue: Track[];
  isPlaying: boolean;
  position: number;
  duration: number;
  shuffleMode: 'real' | 'song' | 'vibe';
  vibeLabel?: string;
  repeatMode: 'off' | 'all' | 'one';
  isLoading: boolean;
  
  // Actions
  setCurrentTrack: (track: Track | null) => Promise<void>;
  setQueue: (queue: Track[]) => void;
  addToQueue: (track: Track, position?: 'next' | 'end') => void;
  removeFromQueue: (index: number) => void;
  reorderQueue: (fromIndex: number, toIndex: number) => void;
  play: () => Promise<void>;
  pause: () => Promise<void>;
  seek: (position: number) => Promise<void>;
  nextTrack: () => Promise<void>;
  previousTrack: () => Promise<void>;
  setShuffleMode: (mode: 'real' | 'song' | 'vibe', vibeLabel?: string) => void;
  setRepeatMode: (mode: 'off' | 'all' | 'one') => void;
  clearQueue: () => Promise<void>;
  initializeAudio: () => Promise<void>;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentTrack: null,
  queue: [],
  isPlaying: false,
  position: 0,
  duration: 0,
  shuffleMode: 'real',
  repeatMode: 'off',
  isLoading: false,
  
  initializeAudio: async () => {
    await AudioService.initialize();
    
    // Set up callbacks for position and status updates
    AudioService.setPositionCallback((position) => {
      set({ position });
    });
    
    AudioService.setStatusCallback((status) => {
      set({ 
        isPlaying: status.isPlaying,
        position: status.position,
        duration: status.duration,
      });
      
      // Handle track finished
      if (status.didJustFinish) {
        get().nextTrack();
      }
    });
  },
  
  setCurrentTrack: async (track) => {
    if (!track) {
      await AudioService.unload();
      await AudioService.hideMediaControls();
      set({ currentTrack: null, position: 0, duration: 0, isPlaying: false });
      return;
    }
    
    set({ isLoading: true });
    
    const success = await AudioService.loadTrack(track);
    if (success) {
      set({ 
        currentTrack: track, 
        position: 0, 
        duration: track.duration || 0,
        isPlaying: false,
        isLoading: false 
      });
      // Show paused media controls for the new track
      await AudioService.showMediaControls(track, false);
    } else {
      set({ isLoading: false });
    }
  },
  
  setQueue: (queue) => set({ queue }),
  
  addToQueue: (track, position = 'end') => {
    const { queue } = get();
    if (position === 'next') {
      set({ queue: [queue[0], track, ...queue.slice(1)] });
    } else {
      set({ queue: [...queue, track] });
    }
  },
  
  removeFromQueue: (index) => {
    const { queue } = get();
    const newQueue = queue.filter((_, i) => i !== index);
    set({ queue: newQueue });
  },
  
  reorderQueue: (fromIndex, toIndex) => {
    const { queue } = get();
    const newQueue = [...queue];
    const [removed] = newQueue.splice(fromIndex, 1);
    newQueue.splice(toIndex, 0, removed);
    set({ queue: newQueue });
  },
  
  play: async () => {
    const success = await AudioService.play();
    if (success) {
      set({ isPlaying: true });
      const { currentTrack } = get();
      if (currentTrack) {
        await AudioService.showMediaControls(currentTrack, true);
      }
    }
  },
  
  pause: async () => {
    const success = await AudioService.pause();
    if (success) {
      set({ isPlaying: false });
      const { currentTrack } = get();
      if (currentTrack) {
        await AudioService.showMediaControls(currentTrack, false);
      }
    }
  },
  
  seek: async (position) => {
    const success = await AudioService.seek(position * 1000); // Convert to milliseconds
    if (success) {
      set({ position });
    }
  },
  
  nextTrack: async () => {
    const { queue, currentTrack } = get();
    if (queue.length === 0) return;
    
    const currentIndex = currentTrack ? queue.findIndex(t => t.id === currentTrack.id) : -1;
    const nextIndex = currentIndex + 1;
    
    if (nextIndex < queue.length) {
      await get().setCurrentTrack(queue[nextIndex]);
    }
  },
  
  previousTrack: async () => {
    const { queue, currentTrack } = get();
    if (queue.length === 0) return;
    
    const currentIndex = currentTrack ? queue.findIndex(t => t.id === currentTrack.id) : -1;
    const previousIndex = currentIndex - 1;
    
    if (previousIndex >= 0) {
      await get().setCurrentTrack(queue[previousIndex]);
    }
  },
  
  setShuffleMode: (mode, vibeLabel) => set({ shuffleMode: mode, vibeLabel }),
  
  setRepeatMode: (mode) => set({ repeatMode: mode }),
  
  clearQueue: async () => {
    await AudioService.unload();
    await AudioService.hideMediaControls();
    set({ queue: [], currentTrack: null, isPlaying: false, position: 0, duration: 0 });
  },
}));
