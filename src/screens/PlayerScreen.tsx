import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { usePlayerStore } from '../store/playerStore';
import { useFeatureGate } from '../services/featureGateService';

const PlayerScreen = () => {
  const {
    currentTrack,
    queue,
    isPlaying,
    shuffleMode,
    play,
    pause,
    nextTrack,
    previousTrack,
    setShuffleMode,
  } = usePlayerStore();

  const { isShuffleModeAvailable, getFeatureGateProps } = useFeatureGate();

  const ShuffleButton = ({ mode, label }: {
    mode: 'real' | 'song' | 'vibe';
    label: string;
  }) => {
    const isAvailable = isShuffleModeAvailable(mode);
    const isActive = shuffleMode === mode;
    const gateProps = getFeatureGateProps(`${mode} shuffle`);

    return (
      <TouchableOpacity
        style={[
          styles.shuffleButton,
          isActive && styles.shuffleButtonActive,
          !isAvailable && styles.shuffleButtonLocked,
        ]}
        onPress={() => isAvailable && setShuffleMode(mode)}
        disabled={!isAvailable}
      >
        <Text style={[
          styles.shuffleButtonText,
          isActive && styles.shuffleButtonTextActive,
          !isAvailable && styles.shuffleButtonTextLocked,
        ]}>
          {label}
        </Text>
        {!isAvailable && (
          <Ionicons name="lock-closed" size={12} color="#666" />
        )}
      </TouchableOpacity>
    );
  };

  const QueueItem = ({ track, index }: {
    track: any; // TODO: Use proper Track type
    index: number;
  }) => (
    <TouchableOpacity style={styles.queueItem}>
      <View style={styles.queueItemInfo}>
        <Text style={styles.queueItemTitle}>{track.title}</Text>
        <Text style={styles.queueItemArtist}>{track.artist}</Text>
      </View>
      <TouchableOpacity style={styles.queueItemAction}>
        <Ionicons name="reorder-three" size={20} color="#666" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Now Playing */}
      <LinearGradient
        colors={['#1a1a2e', '#16213e']}
        style={styles.nowPlayingContainer}
      >
        {currentTrack ? (
          <>
            <View style={styles.trackArtwork}>
              <Ionicons name="musical-note" size={60} color="#6366f1" />
            </View>
            <Text style={styles.trackTitle}>{currentTrack.title}</Text>
            <Text style={styles.trackArtist}>{currentTrack.artist}</Text>
            
            {/* Progress Bar */}
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: '30%' }]} />
              </View>
              <View style={styles.progressTime}>
                <Text style={styles.timeText}>1:23</Text>
                <Text style={styles.timeText}>3:45</Text>
              </View>
            </View>

            {/* Controls */}
            <View style={styles.controls}>
              <TouchableOpacity onPress={previousTrack}>
                <Ionicons name="play-skip-back" size={30} color="#fff" />
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.playButton}
                onPress={isPlaying ? pause : play}
              >
                <Ionicons 
                  name={isPlaying ? "pause" : "play"} 
                  size={30} 
                  color="#fff" 
                />
              </TouchableOpacity>
              
              <TouchableOpacity onPress={nextTrack}>
                <Ionicons name="play-skip-forward" size={30} color="#fff" />
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <View style={styles.noTrack}>
            <Ionicons name="musical-notes" size={80} color="#666" />
            <Text style={styles.noTrackText}>No track playing</Text>
            <Text style={styles.noTrackSubtext}>
              Search for music or join a Mix to start listening
            </Text>
          </View>
        )}
      </LinearGradient>

      {/* Shuffle Modes */}
      <View style={styles.shuffleContainer}>
        <Text style={styles.sectionTitle}>Shuffle Mode</Text>
        <View style={styles.shuffleButtons}>
          <ShuffleButton mode="real" label="Real" />
          <ShuffleButton mode="song" label="By Song" />
          <ShuffleButton mode="vibe" label="By Vibe" />
        </View>
      </View>

      {/* Queue */}
      <View style={styles.queueContainer}>
        <Text style={styles.sectionTitle}>Up Next</Text>
        <ScrollView style={styles.queue}>
          {queue.length === 0 ? (
            <View style={styles.emptyQueue}>
              <Ionicons name="list" size={32} color="#666" />
              <Text style={styles.emptyQueueText}>Queue is empty</Text>
              <Text style={styles.emptyQueueSubtext}>
                Add songs to see them here
              </Text>
            </View>
          ) : (
            queue.map((track, index) => (
              <QueueItem key={index} track={track} index={index} />
            ))
          )}
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  nowPlayingContainer: {
    padding: 20,
    alignItems: 'center',
    paddingBottom: 30,
  },
  trackArtwork: {
    width: 200,
    height: 200,
    borderRadius: 20,
    backgroundColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  trackTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 5,
  },
  trackArtist: {
    fontSize: 18,
    color: '#888',
    textAlign: 'center',
    marginBottom: 30,
  },
  progressContainer: {
    width: '100%',
    marginBottom: 30,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#333',
    borderRadius: 2,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#6366f1',
    borderRadius: 2,
  },
  progressTime: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeText: {
    fontSize: 12,
    color: '#888',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 30,
  },
  noTrack: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  noTrackText: {
    fontSize: 20,
    color: '#888',
    marginTop: 20,
  },
  noTrackSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  shuffleContainer: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  shuffleButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  shuffleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#333',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
    marginHorizontal: 5,
  },
  shuffleButtonActive: {
    backgroundColor: '#6366f1',
  },
  shuffleButtonLocked: {
    backgroundColor: '#1a1a1a',
    opacity: 0.6,
  },
  shuffleButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginRight: 5,
  },
  shuffleButtonTextActive: {
    color: '#fff',
  },
  shuffleButtonTextLocked: {
    color: '#666',
  },
  queueContainer: {
    flex: 1,
    padding: 20,
  },
  queue: {
    flex: 1,
  },
  queueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 15,
    marginBottom: 8,
  },
  queueItemInfo: {
    flex: 1,
  },
  queueItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 2,
  },
  queueItemArtist: {
    fontSize: 14,
    color: '#888',
  },
  queueItemAction: {
    padding: 5,
  },
  emptyQueue: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyQueueText: {
    fontSize: 16,
    color: '#888',
    marginTop: 10,
  },
  emptyQueueSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
});

export default PlayerScreen;
