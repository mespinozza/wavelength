import { create } from 'zustand';
import { Track } from '../types';

interface PlayerState {
  currentTrack: Track | null;
  queue: Track[];
  isPlaying: boolean;
  position: number;
  duration: number;
  shuffleMode: 'real' | 'song' | 'vibe';
  vibeLabel?: string;
  
  // Actions
  setCurrentTrack: (track: Track | null) => void;
  setQueue: (queue: Track[]) => void;
  addToQueue: (track: Track, position?: 'next' | 'end') => void;
  removeFromQueue: (index: number) => void;
  reorderQueue: (fromIndex: number, toIndex: number) => void;
  play: () => void;
  pause: () => void;
  seek: (position: number) => void;
  nextTrack: () => void;
  previousTrack: () => void;
  setShuffleMode: (mode: 'real' | 'song' | 'vibe', vibeLabel?: string) => void;
  clearQueue: () => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentTrack: null,
  queue: [],
  isPlaying: false,
  position: 0,
  duration: 0,
  shuffleMode: 'real',
  
  setCurrentTrack: (track) => set({ currentTrack: track }),
  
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
  
  play: () => set({ isPlaying: true }),
  
  pause: () => set({ isPlaying: false }),
  
  seek: (position) => set({ position }),
  
  nextTrack: () => {
    const { queue, currentTrack } = get();
    if (queue.length === 0) return;
    
    const currentIndex = currentTrack ? queue.findIndex(t => t.id === currentTrack.id) : -1;
    const nextIndex = currentIndex + 1;
    
    if (nextIndex < queue.length) {
      set({ 
        currentTrack: queue[nextIndex], 
        position: 0 
      });
    }
  },
  
  previousTrack: () => {
    const { queue, currentTrack } = get();
    if (queue.length === 0) return;
    
    const currentIndex = currentTrack ? queue.findIndex(t => t.id === currentTrack.id) : -1;
    const previousIndex = currentIndex - 1;
    
    if (previousIndex >= 0) {
      set({ 
        currentTrack: queue[previousIndex], 
        position: 0 
      });
    }
  },
  
  setShuffleMode: (mode, vibeLabel) => set({ shuffleMode: mode, vibeLabel }),
  
  clearQueue: () => set({ queue: [], currentTrack: null, isPlaying: false }),
}));
