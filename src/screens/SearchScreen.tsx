import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFeatureGate } from '../services/featureGateService';
import { AudiusService } from '../services/musicService';
import { usePlayerStore } from '../store/playerStore';
import * as Haptics from 'expo-haptics';

const SearchScreen = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const { isPremium } = useFeatureGate();
  const { setCurrentTrack, setQueue, play } = usePlayerStore();

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      setIsLoading(true);
      console.log('🎵 Searching for:', query);
      
      const results = await AudiusService.searchTracks(query, 20);
      console.log('🎵 Search results:', results);
      
      setSearchResults(results.tracks || []);
    } catch (error) {
      console.error('🎵 Search error:', error);
      setSearchResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Debounce search
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);
  
  const onSearchChange = (text: string) => {
    setSearchQuery(text);
    
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }
    
    debounceTimeout.current = setTimeout(() => {
      handleSearch(text);
    }, 500);
  };

  const handlePlayTrack = async (track: any) => {
    // Add haptic feedback
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    // Set the single track as current and queue
    await setCurrentTrack(track);
    setQueue([track]);
    await play();
    
    console.log('🎵 Playing track:', track.title, 'by', track.artist);
  };

  const SearchResult = ({ track }: { track: any }) => (
    <TouchableOpacity style={styles.searchResult}>
      <View style={styles.resultInfo}>
        <Text style={styles.resultTitle} numberOfLines={1}>{track.title}</Text>
        <Text style={styles.resultArtist} numberOfLines={1}>{track.artist}</Text>
        <Text style={styles.resultSource}>{track.source}</Text>
        {track.duration && (
          <Text style={styles.resultDuration}>
            {Math.floor(track.duration / 60)}:{(track.duration % 60).toString().padStart(2, '0')}
          </Text>
        )}
      </View>
      <TouchableOpacity 
        style={styles.addButton}
        onPress={() => handlePlayTrack(track)}
      >
        <Ionicons name="play" size={20} color="#6366f1" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
      {/* Search Header */}
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search songs, artists..."
            placeholderTextColor="#666"
            value={searchQuery}
            onChangeText={onSearchChange}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#666" />
            </TouchableOpacity>
          )}
        </View>
        {isPremium && (
          <View style={styles.premiumBadge}>
            <Ionicons name="diamond" size={12} color="#6366f1" />
            <Text style={styles.premiumText}>Priority</Text>
          </View>
        )}
      </View>

      {/* Search Results */}
      <ScrollView style={styles.content}>
        {searchQuery.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="search" size={48} color="#666" />
            <Text style={styles.emptyStateText}>Search for music</Text>
            <Text style={styles.emptyStateSubtext}>
              Discover tracks from Audius and other platforms
            </Text>
          </View>
        ) : isLoading ? (
          <View style={styles.loadingState}>
            <Ionicons name="musical-notes" size={48} color="#6366f1" />
            <Text style={styles.loadingText}>Searching...</Text>
          </View>
        ) : searchResults.length > 0 ? (
          <View style={styles.results}>
            <Text style={styles.resultsTitle}>
              Found {searchResults.length} tracks for "{searchQuery}"
            </Text>
            {searchResults.map((track, index) => (
              <SearchResult key={`${track.id}-${index}`} track={track} />
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="musical-notes-outline" size={48} color="#666" />
            <Text style={styles.emptyStateText}>No results found</Text>
            <Text style={styles.emptyStateSubtext}>
              Try searching with different keywords
            </Text>
          </View>
        )}
      </ScrollView>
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
  header: {
    padding: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  searchInput: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
    marginLeft: 10,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 10,
  },
  premiumText: {
    color: '#6366f1',
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 4,
  },
  content: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 18,
    color: '#888',
    marginTop: 15,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
    textAlign: 'center',
  },
  loadingState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    fontSize: 16,
    color: '#6366f1',
    marginTop: 16,
    fontWeight: '500',
  },
  resultDuration: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  results: {
    padding: 20,
  },
  resultsTitle: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
    marginBottom: 15,
  },
  searchResult: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
  },
  resultInfo: {
    flex: 1,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 2,
  },
  resultArtist: {
    fontSize: 14,
    color: '#888',
    marginBottom: 2,
  },
  resultSource: {
    fontSize: 12,
    color: '#6366f1',
    textTransform: 'uppercase',
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default SearchScreen;
