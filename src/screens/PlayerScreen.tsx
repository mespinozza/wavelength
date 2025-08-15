import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Slider from '@react-native-community/slider';
import { Ionicons } from '@expo/vector-icons';
import { usePlayerStore } from '../store/playerStore';
import { useFeatureGate } from '../services/featureGateService';

const PlayerScreen = () => {
  const {
    currentTrack,
    queue,
    isPlaying,
    position,
    duration,
    shuffleMode,
    repeatMode,
    play,
    pause,
    seek,
    nextTrack,
    previousTrack,
    setShuffleMode,
    setRepeatMode,
  } = usePlayerStore();

  const { isShuffleModeAvailable, getFeatureGateProps } = useFeatureGate();

  // Local state for UI interactions
  const [showShuffleOptions, setShowShuffleOptions] = useState(false);
  const [expandedSection, setExpandedSection] = useState<'upNext' | 'lyrics' | 'related' | null>(null);
  
  // Local state for slider position (for smooth dragging)
  const [sliderPosition, setSliderPosition] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  // Reset slider when track changes
  useEffect(() => {
    if (currentTrack) {
      setSliderPosition(0);
      setIsDragging(false);
    }
  }, [currentTrack?.id]); // Reset when track ID changes

  // Update slider when position updates (but not while dragging)
  useEffect(() => {
    if (!isDragging && currentTrack) {
      const trackDuration = currentTrack.duration || 0;
      if (trackDuration > 0) {
        setSliderPosition(position / trackDuration);
      }
    }
  }, [position, isDragging, currentTrack?.duration]);

  // Format time in MM:SS format
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle slider value change
  const handleSliderChange = (value: number) => {
    setSliderPosition(value);
  };

  // Handle when user starts dragging
  const handleSlidingStart = () => {
    setIsDragging(true);
  };

  // Handle when user finishes dragging
  const handleSlidingComplete = async (value: number) => {
    setIsDragging(false);
    if (currentTrack && currentTrack.duration) {
      const newPosition = value * currentTrack.duration;
      await seek(newPosition);
      console.log('🎵 Seeking to position:', formatTime(newPosition));
    }
  };

  // Handle shuffle mode selection
  const handleShuffleSelect = (mode: 'real' | 'song' | 'vibe') => {
    setShuffleMode(mode);
    setShowShuffleOptions(false);
  };

  // Handle repeat mode toggle
  const handleRepeatToggle = () => {
    switch (repeatMode) {
      case 'off':
        setRepeatMode('all');
        break;
      case 'all':
        setRepeatMode('one');
        break;
      case 'one':
        setRepeatMode('off');
        break;
    }
  };

  // Handle section toggle
  const handleSectionToggle = (section: 'upNext' | 'lyrics' | 'related') => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  // Get repeat icon
  const getRepeatIcon = () => {
    switch (repeatMode) {
      case 'off': return 'repeat-outline';
      case 'all': return 'repeat';
      case 'one': return 'repeat';
      default: return 'repeat-outline';
    }
  };

  // Get shuffle icon
  const getShuffleIcon = () => {
    return shuffleMode === 'real' ? 'shuffle' : 'shuffle-outline';
  };



  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
      {/* Now Playing */}
      <LinearGradient
        colors={['#1a1a2e', '#16213e']}
        style={styles.nowPlayingContainer}
      >
        {currentTrack ? (
          <>
            <View style={styles.trackArtwork}>
              {currentTrack.artworkUrl ? (
                <Image 
                  source={{ uri: currentTrack.artworkUrl }} 
                  style={styles.artworkImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.placeholderArtwork}>
                  <Ionicons name="musical-note" size={60} color="#6366f1" />
                </View>
              )}
            </View>
            <Text style={styles.trackTitle}>{currentTrack.title}</Text>
            <Text style={styles.trackArtist}>{currentTrack.artist}</Text>
            
            {/* Interactive Progress Slider */}
            <View style={styles.progressContainer}>
              <View style={styles.progressTime}>
                <Text style={styles.timeText}>
                  {formatTime(isDragging ? sliderPosition * (currentTrack.duration || 0) : position)}
                </Text>
                <Text style={styles.timeText}>
                  {formatTime(currentTrack.duration || 0)}
                </Text>
              </View>
              <Slider
                style={styles.progressSlider}
                minimumValue={0}
                maximumValue={1}
                value={sliderPosition}
                onValueChange={handleSliderChange}
                onSlidingStart={handleSlidingStart}
                onSlidingComplete={handleSlidingComplete}
                minimumTrackTintColor="#6366f1"
                maximumTrackTintColor="#333"
                thumbStyle={styles.sliderThumb}
                trackStyle={styles.sliderTrack}
              />
            </View>

            {/* Controls */}
            <View style={styles.controls}>
              {/* Shuffle Button */}
              <View style={styles.shuffleContainer}>
                <TouchableOpacity 
                  style={styles.controlButton}
                  onPress={() => setShowShuffleOptions(!showShuffleOptions)}
                >
                  <Ionicons name={getShuffleIcon()} size={24} color="#fff" />
                </TouchableOpacity>
                
                {/* Shuffle Options Popup */}
                {showShuffleOptions && (
                  <View style={styles.shufflePopup}>
                    <TouchableOpacity 
                      style={[styles.shuffleOption, shuffleMode === 'real' && styles.activeOption]}
                      onPress={() => handleShuffleSelect('real')}
                    >
                      <Text style={styles.shuffleOptionText}>Regular</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={[styles.shuffleOption, shuffleMode === 'song' && styles.activeOption]}
                      onPress={() => handleShuffleSelect('song')}
                    >
                      <Text style={styles.shuffleOptionText}>By Song</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={[styles.shuffleOption, shuffleMode === 'vibe' && styles.activeOption]}
                      onPress={() => handleShuffleSelect('vibe')}
                    >
                      <Text style={styles.shuffleOptionText}>By Vibe</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              {/* Previous Button */}
              <TouchableOpacity 
                style={styles.controlButton}
                onPress={async () => {
                  console.log('🎵 Previous track pressed');
                  await previousTrack();
                }}
              >
                <Ionicons name="play-skip-back" size={30} color="#fff" />
              </TouchableOpacity>
              
              {/* Play/Pause Button */}
              <TouchableOpacity 
                style={styles.playButton}
                onPress={async () => {
                  console.log('🎵 Play/pause pressed, isPlaying:', isPlaying);
                  isPlaying ? await pause() : await play();
                }}
              >
                <Ionicons 
                  name={isPlaying ? "pause" : "play"} 
                  size={36} 
                  color="#fff" 
                />
              </TouchableOpacity>
              
              {/* Next Button */}
              <TouchableOpacity 
                style={styles.controlButton}
                onPress={async () => {
                  console.log('🎵 Next track pressed');
                  await nextTrack();
                }}
              >
                <Ionicons name="play-skip-forward" size={30} color="#fff" />
              </TouchableOpacity>

              {/* Repeat Button */}
              <TouchableOpacity 
                style={styles.controlButton}
                onPress={handleRepeatToggle}
              >
                <Ionicons name={getRepeatIcon()} size={24} color="#fff" />
                {repeatMode === 'one' && (
                  <View style={styles.repeatOneBadge}>
                    <Text style={styles.repeatOneText}>1</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            {/* Expandable Sections */}
            <View style={styles.sectionsContainer}>
              {/* Section Tabs */}
              <View style={styles.sectionTabs}>
                <TouchableOpacity 
                  style={[styles.sectionTab, expandedSection === 'upNext' && styles.activeSectionTab]}
                  onPress={() => handleSectionToggle('upNext')}
                >
                  <Text style={[styles.sectionTabText, expandedSection === 'upNext' && styles.activeSectionTabText]}>
                    Up Next
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.sectionTab, expandedSection === 'lyrics' && styles.activeSectionTab]}
                  onPress={() => handleSectionToggle('lyrics')}
                >
                  <Text style={[styles.sectionTabText, expandedSection === 'lyrics' && styles.activeSectionTabText]}>
                    Lyrics
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.sectionTab, expandedSection === 'related' && styles.activeSectionTab]}
                  onPress={() => handleSectionToggle('related')}
                >
                  <Text style={[styles.sectionTabText, expandedSection === 'related' && styles.activeSectionTabText]}>
                    Related
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Expanded Content */}
              {expandedSection && (
                <View style={styles.expandedContent}>
                  {expandedSection === 'upNext' && (
                    <ScrollView style={styles.upNextContent}>
                      <Text style={styles.sectionTitle}>Up Next</Text>
                      {queue.slice(1).map((track, index) => (
                        <View key={track.id} style={styles.queueItem}>
                          <Text style={styles.queueItemTitle}>{track.title}</Text>
                          <Text style={styles.queueItemArtist}>{track.artist}</Text>
                        </View>
                      ))}
                      {queue.length <= 1 && (
                        <Text style={styles.emptyText}>No upcoming tracks</Text>
                      )}
                    </ScrollView>
                  )}
                  
                  {expandedSection === 'lyrics' && (
                    <ScrollView style={styles.lyricsContent}>
                      <Text style={styles.sectionTitle}>Lyrics</Text>
                      <Text style={styles.lyricsText}>
                        Lyrics for "{currentTrack?.title}" are not available yet.
                      </Text>
                    </ScrollView>
                  )}
                  
                  {expandedSection === 'related' && (
                    <ScrollView style={styles.relatedContent}>
                      <Text style={styles.sectionTitle}>Related Songs</Text>
                      <Text style={styles.emptyText}>
                        Related songs will be shown here based on your current track.
                      </Text>
                    </ScrollView>
                  )}
                </View>
              )}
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
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000',
  },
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
    overflow: 'hidden',
  },
  artworkImage: {
    width: '100%',
    height: '100%',
    borderRadius: 20,
  },
  placeholderArtwork: {
    width: '100%',
    height: '100%',
    backgroundColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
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
  progressTime: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressSlider: {
    width: '100%',
    height: 20,
  },
  sliderTrack: {
    height: 4,
    borderRadius: 2,
  },
  sliderThumb: {
    backgroundColor: '#6366f1',
    width: 16,
    height: 16,
  },
  timeText: {
    fontSize: 12,
    color: '#888',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 30,
    paddingHorizontal: 20,
  },
  controlButton: {
    padding: 8,
    position: 'relative',
  },
  playButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shuffleContainer: {
    position: 'relative',
  },
  shufflePopup: {
    position: 'absolute',
    bottom: 50,
    left: -20,
    backgroundColor: '#333',
    borderRadius: 12,
    padding: 8,
    minWidth: 120,
    zIndex: 1000,
  },
  shuffleOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  activeOption: {
    backgroundColor: '#6366f1',
  },
  shuffleOptionText: {
    color: '#fff',
    fontSize: 14,
    textAlign: 'center',
  },
  repeatOneBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#6366f1',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  repeatOneText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  sectionsContainer: {
    flex: 1,
    marginTop: 20,
  },
  sectionTabs: {
    flexDirection: 'row',
    borderRadius: 12,
    backgroundColor: '#333',
    padding: 4,
    marginHorizontal: 20,
  },
  sectionTab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeSectionTab: {
    backgroundColor: '#6366f1',
  },
  sectionTabText: {
    color: '#888',
    fontSize: 14,
    fontWeight: '500',
  },
  activeSectionTabText: {
    color: '#fff',
  },
  expandedContent: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    margin: 20,
    borderRadius: 12,
    padding: 20,
  },
  upNextContent: {
    flex: 1,
  },
  lyricsContent: {
    flex: 1,
  },
  relatedContent: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  queueItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  queueItemTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  queueItemArtist: {
    color: '#888',
    fontSize: 14,
    marginTop: 2,
  },
  lyricsText: {
    color: '#888',
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    marginTop: 40,
  },
  emptyText: {
    color: '#888',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 40,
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


});

export default PlayerScreen;
