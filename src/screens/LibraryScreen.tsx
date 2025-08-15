import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFeatureGate } from '../services/featureGateService';
import { useAuthStore } from '../store/authStore';

const LibraryScreen = () => {
  const [activeTab, setActiveTab] = useState<'playlists' | 'liked' | 'recent'>('playlists');
  const { isPremium } = useFeatureGate();
  const user = useAuthStore((state) => state.user);

  const TabButton = ({ 
    id, 
    label, 
    icon 
  }: { 
    id: 'playlists' | 'liked' | 'recent'; 
    label: string; 
    icon: keyof typeof Ionicons.glyphMap;
  }) => (
    <TouchableOpacity
      style={[styles.tabButton, activeTab === id && styles.activeTab]}
      onPress={() => setActiveTab(id)}
    >
      <Ionicons 
        name={icon} 
        size={20} 
        color={activeTab === id ? '#6366f1' : '#888'} 
      />
      <Text style={[
        styles.tabText, 
        activeTab === id && styles.activeTabText
      ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  const EmptyState = ({ message, icon }: { message: string; icon: keyof typeof Ionicons.glyphMap }) => (
    <View style={styles.emptyState}>
      <Ionicons name={icon} size={64} color="#666" />
      <Text style={styles.emptyStateText}>{message}</Text>
      <Text style={styles.emptyStateSubtext}>
        Start exploring music to build your library
      </Text>
    </View>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'playlists':
        return (
          <View style={styles.content}>
            <View style={styles.quickActions}>
              <TouchableOpacity style={styles.createButton}>
                <Ionicons name="add" size={20} color="#fff" />
                <Text style={styles.createButtonText}>Create Playlist</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.actionButton}>
                <Ionicons name="download-outline" size={20} color="#6366f1" />
                <Text style={styles.actionButtonText}>Downloaded</Text>
              </TouchableOpacity>
            </View>
            
            <EmptyState 
              message="No playlists yet" 
              icon="musical-notes-outline" 
            />
          </View>
        );
      
      case 'liked':
        return (
          <View style={styles.content}>
            <EmptyState 
              message="No liked songs yet" 
              icon="heart-outline" 
            />
          </View>
        );
      
      case 'recent':
        return (
          <View style={styles.content}>
            <EmptyState 
              message="No recent activity" 
              icon="time-outline" 
            />
          </View>
        );
      
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.handle?.[0]?.toUpperCase() || 'U'}
            </Text>
          </View>
          <View>
            <Text style={styles.greeting}>Your Library</Text>
            <Text style={styles.username}>{user?.handle}</Text>
          </View>
        </View>
        
        <TouchableOpacity style={styles.searchButton}>
          <Ionicons name="search-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TabButton id="playlists" label="Playlists" icon="list-outline" />
        <TabButton id="liked" label="Liked" icon="heart-outline" />
        <TabButton id="recent" label="Recent" icon="time-outline" />
      </View>

      {/* Content */}
      <ScrollView style={styles.scrollView}>
        {renderContent()}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  username: {
    fontSize: 14,
    color: '#888',
  },
  searchButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1a1a1a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 12,
    backgroundColor: '#1a1a1a',
  },
  activeTab: {
    backgroundColor: '#6366f1',
  },
  tabText: {
    fontSize: 14,
    color: '#888',
    marginLeft: 6,
  },
  activeTabText: {
    color: '#fff',
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
  },
  quickActions: {
    flexDirection: 'row',
    marginBottom: 30,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6366f1',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    marginRight: 12,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
  },
  actionButtonText: {
    color: '#6366f1',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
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

export default LibraryScreen;
