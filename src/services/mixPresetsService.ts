import { MixPreset, Track } from '../types';
import { DatabaseService } from './databaseService';
import { useAuthStore } from '../store/authStore';

export interface PresetExecution {
  presetId: string;
  triggerTrackId: string;
  nextTrackId: string;
  ownerId: string;
  executedAt: Date;
}

export class MixPresetsService {
  private static executionHistory: PresetExecution[] = [];
  private static readonly EXECUTION_COOLDOWN = 5 * 60 * 1000; // 5 minutes to prevent spam

  // Check if a track triggers any active presets
  static async checkForPresets(
    triggerTrackId: string, 
    allowOutsidePresets: boolean = false,
    hostId?: string,
    participantIds: string[] = []
  ): Promise<{ track: Track | null; preset: MixPreset | null }> {
    try {
      // Get all potentially active presets
      const activePresets = await this.getActivePresets(
        allowOutsidePresets, 
        hostId, 
        participantIds
      );

      // Find matching presets for the trigger track
      const matchingPresets = activePresets.filter(preset => 
        preset.triggerTrackId === triggerTrackId && 
        preset.isEnabled &&
        !this.isInCooldown(preset.id, triggerTrackId)
      );

      if (matchingPresets.length === 0) {
        return { track: null, preset: null };
      }

      // If multiple presets match, use priority system
      const selectedPreset = this.selectPresetByPriority(matchingPresets);
      
      // Get the next track for the selected preset
      const nextTrack = await this.getTrackForPreset(selectedPreset);
      
      if (nextTrack) {
        // Record execution
        this.recordExecution({
          presetId: selectedPreset.id,
          triggerTrackId,
          nextTrackId: selectedPreset.nextTrackId,
          ownerId: selectedPreset.ownerId,
          executedAt: new Date(),
        });
        
        return { track: nextTrack, preset: selectedPreset };
      }

      return { track: null, preset: null };
    } catch (error) {
      console.error('Error checking for presets:', error);
      return { track: null, preset: null };
    }
  }

  // Get all active presets based on Mix settings
  private static async getActivePresets(
    allowOutsidePresets: boolean,
    hostId?: string,
    participantIds: string[] = []
  ): Promise<MixPreset[]> {
    const allPresets: MixPreset[] = [];

    // Always include host presets
    if (hostId) {
      const hostPresets = await DatabaseService.getUserMixPresets(hostId);
      allPresets.push(...hostPresets.filter(preset => preset.isEnabled));
    }

    // Include participant presets if allowed
    if (allowOutsidePresets && participantIds.length > 0) {
      const participantPresets = await Promise.all(
        participantIds.map(id => DatabaseService.getUserMixPresets(id))
      );
      
      participantPresets.forEach(presets => {
        allPresets.push(...presets.filter(preset => preset.isEnabled && preset.isPublic));
      });
    }

    return allPresets;
  }

  // Select preset when multiple match (priority system)
  private static selectPresetByPriority(presets: MixPreset[]): MixPreset {
    // Priority rules:
    // 1. Host presets have priority over participant presets
    // 2. More recent presets have priority over older ones
    // 3. If tied, random selection

    const currentUser = useAuthStore.getState().user;
    const isHost = (preset: MixPreset) => preset.ownerId === currentUser?.uid;

    // Separate host and participant presets
    const hostPresets = presets.filter(isHost);
    const participantPresets = presets.filter(preset => !isHost(preset));

    // Host presets take priority
    if (hostPresets.length > 0) {
      return this.selectMostRecentOrRandom(hostPresets);
    }

    return this.selectMostRecentOrRandom(participantPresets);
  }

  // Select most recent preset, or random if same time
  private static selectMostRecentOrRandom(presets: MixPreset[]): MixPreset {
    if (presets.length === 1) return presets[0];

    // Sort by creation date (newest first)
    const sorted = presets.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
    // Check if multiple presets have the same creation time (within 1 minute)
    const newestTime = sorted[0].createdAt.getTime();
    const sameTimePresets = sorted.filter(preset => 
      Math.abs(preset.createdAt.getTime() - newestTime) < 60000 // 1 minute tolerance
    );

    if (sameTimePresets.length > 1) {
      // Random selection among presets with same time
      return sameTimePresets[Math.floor(Math.random() * sameTimePresets.length)];
    }

    return sorted[0];
  }

  // Get track data for a preset
  private static async getTrackForPreset(preset: MixPreset): Promise<Track | null> {
    // This would typically fetch track data from the music service
    // For now, return a placeholder - in real implementation, you'd:
    // 1. Parse the nextTrackId to determine source (soundcloud/audius)
    // 2. Fetch track data from the appropriate service
    // 3. Return the Track object

    try {
      // Example implementation:
      // const [source, trackId] = preset.nextTrackId.split(':');
      // return await MusicService.getTrack(trackId, source as 'soundcloud' | 'audius');
      
      // Placeholder for now
      return {
        id: preset.nextTrackId,
        source: 'soundcloud',
        title: 'Preset Track',
        artist: 'Unknown Artist',
        duration: 180,
        streamUrl: '',
      };
    } catch (error) {
      console.error('Error fetching track for preset:', error);
      return null;
    }
  }

  // Check if preset is in cooldown period
  private static isInCooldown(presetId: string, triggerTrackId: string): boolean {
    const recentExecutions = this.executionHistory.filter(execution => 
      execution.presetId === presetId &&
      execution.triggerTrackId === triggerTrackId &&
      Date.now() - execution.executedAt.getTime() < this.EXECUTION_COOLDOWN
    );

    return recentExecutions.length > 0;
  }

  // Record preset execution
  private static recordExecution(execution: PresetExecution): void {
    this.executionHistory.push(execution);
    
    // Clean up old executions (keep only last 100)
    if (this.executionHistory.length > 100) {
      this.executionHistory = this.executionHistory.slice(-100);
    }
  }

  // Create a new mix preset
  static async createPreset(
    triggerTrackId: string,
    nextTrackId: string,
    isPublic: boolean = false
  ): Promise<string | null> {
    const user = useAuthStore.getState().user;
    if (!user) return null;

    try {
      const preset: Omit<MixPreset, 'id' | 'createdAt'> = {
        ownerId: user.uid,
        triggerTrackId,
        nextTrackId,
        isPublic,
        isEnabled: true,
      };

      const presetId = await DatabaseService.createMixPreset(preset);
      return presetId;
    } catch (error) {
      console.error('Error creating preset:', error);
      return null;
    }
  }

  // Update preset settings
  static async updatePreset(
    presetId: string,
    updates: Partial<Pick<MixPreset, 'isPublic' | 'isEnabled'>>
  ): Promise<boolean> {
    try {
      await DatabaseService.updateDoc('presets', presetId, updates);
      return true;
    } catch (error) {
      console.error('Error updating preset:', error);
      return false;
    }
  }

  // Delete a preset
  static async deletePreset(presetId: string): Promise<boolean> {
    try {
      await DatabaseService.deleteMixPreset(presetId);
      return true;
    } catch (error) {
      console.error('Error deleting preset:', error);
      return false;
    }
  }

  // Get user's presets with usage statistics
  static async getUserPresetsWithStats(userId: string): Promise<Array<MixPreset & { usageCount: number; lastUsed?: Date }>> {
    try {
      const presets = await DatabaseService.getUserMixPresets(userId);
      
      return presets.map(preset => {
        const executions = this.executionHistory.filter(exec => exec.presetId === preset.id);
        const lastExecution = executions.sort((a, b) => b.executedAt.getTime() - a.executedAt.getTime())[0];
        
        return {
          ...preset,
          usageCount: executions.length,
          lastUsed: lastExecution?.executedAt,
        };
      });
    } catch (error) {
      console.error('Error fetching user presets with stats:', error);
      return [];
    }
  }

  // Get preset suggestions based on user's listening history
  static async getPresetSuggestions(userId: string, limit: number = 5): Promise<Array<{
    triggerTrack: Track;
    suggestedTracks: Track[];
    confidence: number;
    reason: string;
  }>> {
    // This would analyze the user's listening patterns to suggest preset combinations
    // For now, return empty array - in real implementation:
    // 1. Analyze user's listening history
    // 2. Find frequently played track sequences
    // 3. Suggest presets based on common patterns
    // 4. Use collaborative filtering with other users
    
    return [];
  }

  // Validate preset before creation
  static validatePreset(triggerTrackId: string, nextTrackId: string): {
    isValid: boolean;
    error?: string;
  } {
    if (!triggerTrackId || !nextTrackId) {
      return { isValid: false, error: 'Both trigger and next track must be specified' };
    }

    if (triggerTrackId === nextTrackId) {
      return { isValid: false, error: 'Trigger and next track cannot be the same' };
    }

    // Additional validation could include:
    // - Check if tracks exist and are accessible
    // - Verify track sources are supported
    // - Check for preset conflicts

    return { isValid: true };
  }

  // Get execution statistics for analytics
  static getExecutionStats(): {
    totalExecutions: number;
    uniquePresets: number;
    topPresets: Array<{ presetId: string; executionCount: number }>;
    executionsToday: number;
  } {
    const today = new Date().toDateString();
    const executionsToday = this.executionHistory.filter(exec => 
      exec.executedAt.toDateString() === today
    ).length;

    const presetCounts = new Map<string, number>();
    this.executionHistory.forEach(exec => {
      presetCounts.set(exec.presetId, (presetCounts.get(exec.presetId) || 0) + 1);
    });

    const topPresets = Array.from(presetCounts.entries())
      .map(([presetId, executionCount]) => ({ presetId, executionCount }))
      .sort((a, b) => b.executionCount - a.executionCount)
      .slice(0, 10);

    return {
      totalExecutions: this.executionHistory.length,
      uniquePresets: presetCounts.size,
      topPresets,
      executionsToday,
    };
  }

  // Clear execution history (for privacy/reset)
  static clearExecutionHistory(): void {
    this.executionHistory = [];
  }

  // Export presets for backup/sharing
  static async exportUserPresets(userId: string): Promise<string> {
    try {
      const presets = await DatabaseService.getUserMixPresets(userId);
      const exportData = {
        version: '1.0',
        exportedAt: new Date().toISOString(),
        userId,
        presets: presets.map(preset => ({
          triggerTrackId: preset.triggerTrackId,
          nextTrackId: preset.nextTrackId,
          isPublic: preset.isPublic,
          isEnabled: preset.isEnabled,
          createdAt: preset.createdAt.toISOString(),
        })),
      };

      return JSON.stringify(exportData, null, 2);
    } catch (error) {
      console.error('Error exporting presets:', error);
      throw error;
    }
  }

  // Import presets from backup
  static async importUserPresets(userId: string, importData: string): Promise<{
    success: boolean;
    importedCount: number;
    skippedCount: number;
    errors: string[];
  }> {
    try {
      const data = JSON.parse(importData);
      const results = {
        success: true,
        importedCount: 0,
        skippedCount: 0,
        errors: [] as string[],
      };

      if (!data.presets || !Array.isArray(data.presets)) {
        return {
          success: false,
          importedCount: 0,
          skippedCount: 0,
          errors: ['Invalid import format'],
        };
      }

      for (const presetData of data.presets) {
        try {
          const validation = this.validatePreset(presetData.triggerTrackId, presetData.nextTrackId);
          if (!validation.isValid) {
            results.skippedCount++;
            results.errors.push(`Skipped preset: ${validation.error}`);
            continue;
          }

          await this.createPreset(
            presetData.triggerTrackId,
            presetData.nextTrackId,
            presetData.isPublic || false
          );
          results.importedCount++;
        } catch (error) {
          results.skippedCount++;
          results.errors.push(`Failed to import preset: ${error}`);
        }
      }

      return results;
    } catch (error) {
      console.error('Error importing presets:', error);
      return {
        success: false,
        importedCount: 0,
        skippedCount: 0,
        errors: ['Failed to parse import data'],
      };
    }
  }
}
