import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRoute, useNavigation } from '@react-navigation/native';
import { usePlayerStore } from '../store/playerStore';
import { useFeatureGate } from '../services/featureGateService';
import { Track } from '../types';

interface PlaylistScreenProps {
  route: {
    params: {
      playlistId: string;
      playlistName: string;
      playlistDescription?: string;
      tracks?: Track[];
      coverUrl?: string;
    };
  };
}

const PlaylistScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { playlistId, playlistName, playlistDescription, tracks = [], coverUrl } = route.params as any;
  
  const { setCurrentTrack, setQueue, play } = usePlayerStore();
  const { isPremium } = useFeatureGate();
  const [isShuffled, setIsShuffled] = useState(false);

  const handlePlayTrack = (track: Track, index: number) => {
    const queue = isShuffled ? shuffleArray([...tracks]) : tracks;
    const startIndex = queue.findIndex(t => t.id === track.id);
    
    setQueue(queue);
    setCurrentTrack(track);
    play();
  };

  const handlePlayAll = () => {
    if (tracks.length === 0) return;
    
    const queue = isShuffled ? shuffleArray([...tracks]) : tracks;
    setQueue(queue);
    setCurrentTrack(queue[0]);
    play();
  };

  const shuffleArray = <T,>(array: T[]): T[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const formatDuration = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const TrackItem = ({ item, index }: { item: Track; index: number }) => (
    <TouchableOpacity 
      style={styles.trackItem}
      onPress={() => handlePlayTrack(item, index)}
    >
      <View style={styles.trackNumber}>
        <Text style={styles.trackNumberText}>{index + 1}</Text>
      </View>
      
      {item.artworkUrl ? (
        <Image source={{ uri: item.artworkUrl }} style={styles.trackArtwork} />
      ) : (
        <View style={styles.placeholderArtwork}>
          <Ionicons name="musical-notes" size={16} color="#888" />
        </View>
      )}
      
      <View style={styles.trackInfo}>
        <Text style={styles.trackTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.trackArtist} numberOfLines={1}>
          {item.artist}
        </Text>
      </View>
      
      <Text style={styles.trackDuration}>
        {formatDuration(item.duration)}
      </Text>
      
      <TouchableOpacity style={styles.trackMenu}>
        <Ionicons name="ellipsis-vertical" size={16} color="#888" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#1a1a1a', '#000']}
        style={styles.header}
      >
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={24} color="#fff" />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.menuButton}>
          <Ionicons name="ellipsis-horizontal" size={24} color="#fff" />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView style={styles.content}>
        {/* Playlist Info */}
        <View style={styles.playlistInfo}>
          {coverUrl ? (
            <Image source={{ uri: coverUrl }} style={styles.coverImage} />
          ) : (
            <View style={styles.placeholderCover}>
              <Ionicons name="musical-notes" size={48} color="#888" />
            </View>
          )}
          
          <Text style={styles.playlistTitle}>{playlistName}</Text>
          {playlistDescription && (
            <Text style={styles.playlistDescription}>{playlistDescription}</Text>
          )}
          
          <View style={styles.playlistStats}>
            <Text style={styles.statsText}>
              {tracks.length} song{tracks.length !== 1 ? 's' : ''}
            </Text>
            <Text style={styles.statsDot}>•</Text>
            <Text style={styles.statsText}>
              {Math.floor(tracks.reduce((total, track) => total + track.duration, 0) / 60)} min
            </Text>
          </View>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity 
            style={styles.playButton}
            onPress={handlePlayAll}
            disabled={tracks.length === 0}
          >
            <Ionicons name="play" size={24} color="#fff" />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.shuffleButton, isShuffled && styles.shuffleButtonActive]}
            onPress={() => setIsShuffled(!isShuffled)}
          >
            <Ionicons name="shuffle" size={20} color={isShuffled ? "#6366f1" : "#888"} />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.downloadButton}>
            <Ionicons name="download-outline" size={20} color="#888" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.shareButton}>
            <Ionicons name="share-outline" size={20} color="#888" />
          </TouchableOpacity>
        </View>

        {/* Track List */}
        <View style={styles.trackList}>
          {tracks.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="musical-notes-outline" size={64} color="#666" />
              <Text style={styles.emptyStateText}>No tracks in this playlist</Text>
              <Text style={styles.emptyStateSubtext}>
                Add some music to get started
              </Text>
            </View>
          ) : (
            <FlatList
              data={tracks}
              renderItem={TrackItem}
              keyExtractor={(item, index) => `${item.id}-${index}`}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  playlistInfo: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  coverImage: {
    width: 200,
    height: 200,
    borderRadius: 8,
    marginBottom: 20,
  },
  placeholderCover: {
    width: 200,
    height: 200,
    borderRadius: 8,
    backgroundColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  playlistTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },
  playlistDescription: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginBottom: 12,
  },
  playlistStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statsText: {
    fontSize: 14,
    color: '#888',
  },
  statsDot: {
    fontSize: 14,
    color: '#888',
    marginHorizontal: 8,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  playButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 20,
  },
  shuffleButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1a1a1a',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  shuffleButtonActive: {
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
  },
  downloadButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1a1a1a',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  shareButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1a1a1a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackList: {
    paddingHorizontal: 20,
    paddingBottom: 100, // Extra space for floating player
  },
  trackItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  trackNumber: {
    width: 30,
    alignItems: 'center',
  },
  trackNumberText: {
    fontSize: 14,
    color: '#888',
  },
  trackArtwork: {
    width: 40,
    height: 40,
    borderRadius: 4,
    marginRight: 12,
  },
  placeholderArtwork: {
    width: 40,
    height: 40,
    borderRadius: 4,
    backgroundColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  trackInfo: {
    flex: 1,
  },
  trackTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#fff',
    marginBottom: 2,
  },
  trackArtist: {
    fontSize: 14,
    color: '#888',
  },
  trackDuration: {
    fontSize: 14,
    color: '#888',
    marginRight: 12,
  },
  trackMenu: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  separator: {
    height: 1,
    backgroundColor: '#333',
    marginLeft: 82, // Account for track number and artwork
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
});

export default PlaylistScreen;
