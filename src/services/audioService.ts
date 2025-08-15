import { Audio } from 'expo-av';
import * as Notifications from 'expo-notifications';
import { Track } from '../types';

export class AudioService {
  private static sound: Audio.Sound | null = null;
  private static currentTrack: Track | null = null;
  private static positionCallback: ((position: number) => void) | null = null;
  private static statusCallback: ((status: any) => void) | null = null;

  static async initialize() {
    try {
      // Set audio mode for background playback
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
        playsInSilentModeIOS: true,
      });

      // Configure notification handler for media controls
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: false,
          shouldPlaySound: false,
          shouldSetBadge: false,
        }),
      });

      console.log('🎵 Audio service initialized with background support');
    } catch (error) {
      console.error('❌ Failed to initialize audio:', error);
    }
  }

  static async loadTrack(track: Track): Promise<boolean> {
    try {
      // Unload previous track
      await this.unload();

      console.log('🎵 Loading track:', track.title, 'from', track.streamUrl);

      // Create new sound object
      const { sound } = await Audio.Sound.createAsync(
        { uri: track.streamUrl },
        { 
          shouldPlay: false,
          progressUpdateIntervalMillis: 1000,
        },
        this.onPlaybackStatusUpdate
      );

      this.sound = sound;
      this.currentTrack = track;

      console.log('✅ Track loaded successfully');
      return true;
    } catch (error) {
      console.error('❌ Failed to load track:', error);
      return false;
    }
  }

  static async play(): Promise<boolean> {
    try {
      if (!this.sound) {
        console.warn('⚠️ No track loaded');
        return false;
      }

      await this.sound.playAsync();
      console.log('▶️ Playback started');
      return true;
    } catch (error) {
      console.error('❌ Failed to play:', error);
      return false;
    }
  }

  static async pause(): Promise<boolean> {
    try {
      if (!this.sound) {
        console.warn('⚠️ No track loaded');
        return false;
      }

      await this.sound.pauseAsync();
      console.log('⏸️ Playback paused');
      return true;
    } catch (error) {
      console.error('❌ Failed to pause:', error);
      return false;
    }
  }

  static async seek(positionMillis: number): Promise<boolean> {
    try {
      if (!this.sound) {
        console.warn('⚠️ No track loaded');
        return false;
      }

      await this.sound.setPositionAsync(positionMillis);
      console.log('⏭️ Seeked to:', Math.floor(positionMillis / 1000), 'seconds');
      return true;
    } catch (error) {
      console.error('❌ Failed to seek:', error);
      return false;
    }
  }

  static async stop(): Promise<void> {
    try {
      if (this.sound) {
        await this.sound.stopAsync();
        console.log('⏹️ Playback stopped');
      }
    } catch (error) {
      console.error('❌ Failed to stop:', error);
    }
  }

  static async unload(): Promise<void> {
    try {
      if (this.sound) {
        await this.sound.unloadAsync();
        this.sound = null;
        console.log('🗑️ Track unloaded');
      }
    } catch (error) {
      console.error('❌ Failed to unload:', error);
    }
  }

  static setPositionCallback(callback: (position: number) => void) {
    this.positionCallback = callback;
  }

  static setStatusCallback(callback: (status: any) => void) {
    this.statusCallback = callback;
  }

  static getCurrentTrack(): Track | null {
    return this.currentTrack;
  }

  static async showMediaControls(track: Track, isPlaying: boolean) {
    try {
      await Notifications.scheduleNotificationAsync({
        identifier: 'wavelength-media-controls',
        content: {
          title: track.title,
          body: `${track.artist} • ${isPlaying ? 'Playing' : 'Paused'}`,
          data: {
            type: 'media-control',
            trackId: track.id,
            isPlaying,
          },
          categoryIdentifier: 'media-controls',
        },
        trigger: null, // Show immediately
      });
    } catch (error) {
      console.error('❌ Failed to show media controls:', error);
    }
  }

  static async hideMediaControls() {
    try {
      await Notifications.dismissNotificationAsync('wavelength-media-controls');
    } catch (error) {
      console.error('❌ Failed to hide media controls:', error);
    }
  }

  private static onPlaybackStatusUpdate = (status: any) => {
    if (status.isLoaded) {
      // Update position (convert from milliseconds to seconds)
      if (this.positionCallback && typeof status.positionMillis === 'number') {
        this.positionCallback(Math.floor(status.positionMillis / 1000));
      }

      // Call status callback with full status
      if (this.statusCallback) {
        this.statusCallback({
          isPlaying: status.isPlaying || false,
          position: Math.floor((status.positionMillis || 0) / 1000),
          duration: Math.floor((status.durationMillis || 0) / 1000),
          didJustFinish: status.didJustFinish || false,
        });
      }
    } else if (status.error) {
      console.error('❌ Playback error:', status.error);
    }
  };
}
