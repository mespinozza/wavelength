import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFeatureGate } from '../services/featureGateService';

const SearchScreen = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const { isPremium } = useFeatureGate();

  const SearchResult = ({ 
    title, 
    artist, 
    source 
  }: {
    title: string;
    artist: string;
    source: 'soundcloud' | 'audius';
  }) => (
    <TouchableOpacity style={styles.searchResult}>
      <View style={styles.resultInfo}>
        <Text style={styles.resultTitle}>{title}</Text>
        <Text style={styles.resultArtist}>{artist}</Text>
        <Text style={styles.resultSource}>{source}</Text>
      </View>
      <TouchableOpacity style={styles.addButton}>
        <Ionicons name="add" size={20} color="#6366f1" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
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
            onChangeText={setSearchQuery}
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
              Find tracks from SoundCloud and Audius
            </Text>
          </View>
        ) : (
          <View style={styles.results}>
            <Text style={styles.resultsTitle}>
              Results for "{searchQuery}"
            </Text>
            {/* Mock search results */}
            <SearchResult
              title="Example Song 1"
              artist="Example Artist"
              source="soundcloud"
            />
            <SearchResult
              title="Example Song 2"
              artist="Another Artist"
              source="audius"
            />
          </View>
        )}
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
