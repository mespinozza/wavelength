import { Mix, Track } from '../types';
import { DatabaseService } from './databaseService';
import { MixPresetsService } from './mixPresetsService';
import { useAuthStore } from '../store/authStore';
import { usePlayerStore } from '../store/playerStore';

export interface MixParticipant {
  userId: string;
  handle: string;
  avatarUrl?: string;
  joinedAt: Date;
  isActive: boolean;
}

export interface QueueAction {
  type: 'add' | 'remove' | 'reorder' | 'clear';
  trackId?: string;
  fromIndex?: number;
  toIndex?: number;
  userId: string;
  timestamp: Date;
}

export class MixSessionService {
  private static activeMixId: string | null = null;
  private static mixListener: (() => void) | null = null;
  private static participantMap = new Map<string, MixParticipant>();

  // Generate unique invite code
  private static generateInviteCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  // Create a new Mix session
  static async createMix(
    allowOutsidePresets: boolean = false,
    lockQueue: boolean = false
  ): Promise<string | null> {
    const user = useAuthStore.getState().user;
    if (!user) return null;

    try {
      const inviteCode = this.generateInviteCode();
      
      const mix: Omit<Mix, 'id' | 'createdAt' | 'updatedAt'> = {
        hostId: user.uid,
        inviteCode,
        allowOutsidePresets,
        lockQueue,
        queue: [],
        participants: [user.uid],
        isActive: true,
      };

      const mixId = await DatabaseService.createMix(mix);
      
      // Set as active mix
      this.activeMixId = mixId;
      
      // Start listening to changes
      this.startListening(mixId);
      
      return mixId;
    } catch (error) {
      console.error('Error creating mix:', error);
      return null;
    }
  }

  // Join an existing Mix session
  static async joinMix(inviteCode: string): Promise<{ success: boolean; mixId?: string; error?: string }> {
    const user = useAuthStore.getState().user;
    if (!user) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      const mix = await DatabaseService.getMixByInviteCode(inviteCode);
      if (!mix) {
        return { success: false, error: 'Mix session not found' };
      }

      if (!mix.isActive) {
        return { success: false, error: 'Mix session is no longer active' };
      }

      // Add user to participants if not already in
      if (!mix.participants.includes(user.uid)) {
        const updatedParticipants = [...mix.participants, user.uid];
        await DatabaseService.updateMix(mix.id, {
          participants: updatedParticipants,
        });
      }

      // Set as active mix
      this.activeMixId = mix.id;
      
      // Start listening to changes
      this.startListening(mix.id);
      
      return { success: true, mixId: mix.id };
    } catch (error) {
      console.error('Error joining mix:', error);
      return { success: false, error: 'Failed to join mix session' };
    }
  }

  // Leave the current Mix session
  static async leaveMix(): Promise<boolean> {
    const user = useAuthStore.getState().user;
    if (!user || !this.activeMixId) return false;

    try {
      const mix = await DatabaseService.getMix(this.activeMixId);
      if (!mix) return false;

      const updatedParticipants = mix.participants.filter(id => id !== user.uid);
      
      // If host is leaving and there are other participants, transfer host
      if (mix.hostId === user.uid && updatedParticipants.length > 0) {
        await DatabaseService.updateMix(mix.id, {
          hostId: updatedParticipants[0],
          participants: updatedParticipants,
        });
      } else if (updatedParticipants.length === 0) {
        // If no participants left, deactivate the mix
        await DatabaseService.updateMix(mix.id, {
          isActive: false,
          participants: [],
        });
      } else {
        // Just remove the participant
        await DatabaseService.updateMix(mix.id, {
          participants: updatedParticipants,
        });
      }

      // Clean up local state
      this.stopListening();
      this.activeMixId = null;
      this.participantMap.clear();

      return true;
    } catch (error) {
      console.error('Error leaving mix:', error);
      return false;
    }
  }

  // Add track to queue
  static async addToQueue(track: Track, position: 'next' | 'end' = 'end'): Promise<boolean> {
    const user = useAuthStore.getState().user;
    if (!user || !this.activeMixId) return false;

    try {
      const mix = await DatabaseService.getMix(this.activeMixId);
      if (!mix) return false;

      // Check permissions
      if (mix.lockQueue && mix.hostId !== user.uid) {
        return false; // Not allowed to modify locked queue
      }

      const queueItem = {
        trackId: track.id,
        source: track.source,
        addedBy: user.uid,
        addedAt: new Date(),
      };

      let updatedQueue;
      if (position === 'next' && mix.queue.length > 0) {
        updatedQueue = [mix.queue[0], queueItem, ...mix.queue.slice(1)];
      } else if (position === 'next') {
        updatedQueue = [queueItem, ...mix.queue];
      } else {
        updatedQueue = [...mix.queue, queueItem];
      }

      await DatabaseService.updateMix(mix.id, {
        queue: updatedQueue,
      });

      return true;
    } catch (error) {
      console.error('Error adding track to queue:', error);
      return false;
    }
  }

  // Remove track from queue
  static async removeFromQueue(index: number): Promise<boolean> {
    const user = useAuthStore.getState().user;
    if (!user || !this.activeMixId) return false;

    try {
      const mix = await DatabaseService.getMix(this.activeMixId);
      if (!mix) return false;

      // Check permissions
      const queueItem = mix.queue[index];
      if (!queueItem) return false;

      const canRemove = mix.hostId === user.uid || 
                       queueItem.addedBy === user.uid ||
                       !mix.lockQueue;

      if (!canRemove) return false;

      const updatedQueue = mix.queue.filter((_, i) => i !== index);
      
      await DatabaseService.updateMix(mix.id, {
        queue: updatedQueue,
      });

      return true;
    } catch (error) {
      console.error('Error removing track from queue:', error);
      return false;
    }
  }

  // Reorder queue
  static async reorderQueue(fromIndex: number, toIndex: number): Promise<boolean> {
    const user = useAuthStore.getState().user;
    if (!user || !this.activeMixId) return false;

    try {
      const mix = await DatabaseService.getMix(this.activeMixId);
      if (!mix) return false;

      // Check permissions
      if (mix.lockQueue && mix.hostId !== user.uid) {
        return false;
      }

      const updatedQueue = [...mix.queue];
      const [movedItem] = updatedQueue.splice(fromIndex, 1);
      updatedQueue.splice(toIndex, 0, movedItem);

      await DatabaseService.updateMix(mix.id, {
        queue: updatedQueue,
      });

      return true;
    } catch (error) {
      console.error('Error reordering queue:', error);
      return false;
    }
  }

  // Start playing a track
  static async startTrack(trackIndex: number): Promise<boolean> {
    const user = useAuthStore.getState().user;
    if (!user || !this.activeMixId) return false;

    try {
      const mix = await DatabaseService.getMix(this.activeMixId);
      if (!mix) return false;

      // Only host can control playback
      if (mix.hostId !== user.uid) return false;

      const track = mix.queue[trackIndex];
      if (!track) return false;

      const nowPlaying = {
        trackId: track.trackId,
        source: track.source,
        startedAt: new Date(),
        position: 0,
      };

      await DatabaseService.updateMix(mix.id, { nowPlaying });

      // Check for Mix Presets
      const presetResult = await MixPresetsService.checkForPresets(
        track.trackId,
        mix.allowOutsidePresets,
        mix.hostId,
        mix.participants
      );

      // If preset found, add the next track to queue
      if (presetResult.track && presetResult.preset) {
        await this.addToQueue(presetResult.track, 'next');
      }

      return true;
    } catch (error) {
      console.error('Error starting track:', error);
      return false;
    }
  }

  // Update playback position
  static async updatePosition(position: number): Promise<boolean> {
    const user = useAuthStore.getState().user;
    if (!user || !this.activeMixId) return false;

    try {
      const mix = await DatabaseService.getMix(this.activeMixId);
      if (!mix || !mix.nowPlaying) return false;

      // Only host can control playback
      if (mix.hostId !== user.uid) return false;

      const updatedNowPlaying = {
        ...mix.nowPlaying,
        position,
      };

      await DatabaseService.updateMix(mix.id, {
        nowPlaying: updatedNowPlaying,
      });

      return true;
    } catch (error) {
      console.error('Error updating position:', error);
      return false;
    }
  }

  // Update Mix settings
  static async updateMixSettings(settings: {
    allowOutsidePresets?: boolean;
    lockQueue?: boolean;
  }): Promise<boolean> {
    const user = useAuthStore.getState().user;
    if (!user || !this.activeMixId) return false;

    try {
      const mix = await DatabaseService.getMix(this.activeMixId);
      if (!mix || mix.hostId !== user.uid) return false;

      await DatabaseService.updateMix(mix.id, settings);
      return true;
    } catch (error) {
      console.error('Error updating mix settings:', error);
      return false;
    }
  }

  // Get current Mix data
  static async getCurrentMix(): Promise<Mix | null> {
    if (!this.activeMixId) return null;

    try {
      return await DatabaseService.getMix(this.activeMixId);
    } catch (error) {
      console.error('Error getting current mix:', error);
      return null;
    }
  }

  // Get participant information
  static async getParticipants(): Promise<MixParticipant[]> {
    if (!this.activeMixId) return [];

    try {
      const mix = await DatabaseService.getMix(this.activeMixId);
      if (!mix) return [];

      const participants: MixParticipant[] = [];
      
      for (const userId of mix.participants) {
        let participant = this.participantMap.get(userId);
        
        if (!participant) {
          const user = await DatabaseService.getUser(userId);
          if (user) {
            participant = {
              userId: user.uid,
              handle: user.handle,
              avatarUrl: user.avatarUrl,
              joinedAt: new Date(), // This would be tracked separately in a real app
              isActive: true,
            };
            this.participantMap.set(userId, participant);
          }
        }
        
        if (participant) {
          participants.push(participant);
        }
      }

      return participants;
    } catch (error) {
      console.error('Error getting participants:', error);
      return [];
    }
  }

  // Start listening to Mix changes
  private static startListening(mixId: string): void {
    this.stopListening(); // Clean up any existing listener

    this.mixListener = DatabaseService.listenToMix(mixId, (mix) => {
      if (mix) {
        // Update player store with latest mix data
        const playerStore = usePlayerStore.getState();
        
        // Update queue if changed
        // Note: In a real implementation, you'd convert mix queue items to Track objects
        // playerStore.setQueue(convertedTracks);

        // Update now playing if changed
        if (mix.nowPlaying) {
          // playerStore.setCurrentTrack(convertedTrack);
          // playerStore.seek(mix.nowPlaying.position);
        }
      }
    });
  }

  // Stop listening to Mix changes
  private static stopListening(): void {
    if (this.mixListener) {
      this.mixListener();
      this.mixListener = null;
    }
  }

  // Get Mix session statistics
  static async getMixStats(mixId: string): Promise<{
    duration: number;
    tracksPlayed: number;
    participantCount: number;
    queueSize: number;
    presetsTriggered: number;
  } | null> {
    try {
      const mix = await DatabaseService.getMix(mixId);
      if (!mix) return null;

      // Calculate stats
      const duration = Date.now() - mix.createdAt.getTime();
      
      return {
        duration,
        tracksPlayed: 0, // Would track this separately
        participantCount: mix.participants.length,
        queueSize: mix.queue.length,
        presetsTriggered: 0, // Would track this separately
      };
    } catch (error) {
      console.error('Error getting mix stats:', error);
      return null;
    }
  }

  // End Mix session
  static async endMix(): Promise<boolean> {
    const user = useAuthStore.getState().user;
    if (!user || !this.activeMixId) return false;

    try {
      const mix = await DatabaseService.getMix(this.activeMixId);
      if (!mix || mix.hostId !== user.uid) return false;

      await DatabaseService.updateMix(mix.id, {
        isActive: false,
      });

      // Clean up local state
      this.stopListening();
      this.activeMixId = null;
      this.participantMap.clear();

      return true;
    } catch (error) {
      console.error('Error ending mix:', error);
      return false;
    }
  }

  // Get active Mix ID
  static getActiveMixId(): string | null {
    return this.activeMixId;
  }

  // Check if user is host of current Mix
  static isHost(): boolean {
    const user = useAuthStore.getState().user;
    return user?.uid === this.getCurrentHostId();
  }

  // Get current host ID
  static getCurrentHostId(): string | null {
    // Would need to get this from current mix data
    // For now, return null - in real implementation, maintain this in local state
    return null;
  }

  // Generate shareable Mix link
  static generateShareLink(inviteCode: string): string {
    return `wavelength://join-mix/${inviteCode}`;
  }

  // Parse Mix invite link
  static parseInviteLink(url: string): string | null {
    const match = url.match(/wavelength:\/\/join-mix\/([A-Z0-9]{6})/);
    return match ? match[1] : null;
  }
}
