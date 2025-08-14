import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../store/authStore';
import { useFeatureGate } from '../services/featureGateService';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Main'>;

const HomeScreen = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const user = useAuthStore((state) => state.user);
  const { isPremium, accountType, limits } = useFeatureGate();

  const QuickAction = ({ 
    icon, 
    title, 
    subtitle, 
    onPress,
    locked = false 
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle: string;
    onPress: () => void;
    locked?: boolean;
  }) => (
    <TouchableOpacity 
      style={[styles.quickAction, locked && styles.lockedAction]} 
      onPress={onPress}
    >
      <View style={styles.actionIcon}>
        <Ionicons name={icon} size={24} color={locked ? "#666" : "#6366f1"} />
        {locked && (
          <View style={styles.lockIcon}>
            <Ionicons name="lock-closed" size={12} color="#fff" />
          </View>
        )}
      </View>
      <View style={styles.actionText}>
        <Text style={[styles.actionTitle, locked && styles.lockedText]}>
          {title}
        </Text>
        <Text style={[styles.actionSubtitle, locked && styles.lockedText]}>
          {subtitle}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#666" />
    </TouchableOpacity>
  );

  const StatsCard = ({ label, value, limit }: {
    label: string;
    value: number;
    limit: number | string;
  }) => (
    <View style={styles.statsCard}>
      <Text style={styles.statsValue}>{value}</Text>
      <Text style={styles.statsLimit}>/ {limit === Infinity ? '∞' : limit}</Text>
      <Text style={styles.statsLabel}>{label}</Text>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.username}>{user?.handle}</Text>
        </View>
        <View style={styles.headerActions}>
          {!isPremium && (
            <TouchableOpacity 
              style={styles.upgradeButton}
              onPress={() => navigation.navigate('Upgrade')}
            >
              <Ionicons name="diamond" size={16} color="#fff" />
              <Text style={styles.upgradeButtonText}>Upgrade</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity 
            style={styles.settingsButton}
            onPress={() => navigation.navigate('Settings')}
          >
            <Ionicons name="settings" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Account Status */}
      <View style={styles.accountStatus}>
        <View style={styles.accountBadge}>
          <Text style={styles.accountType}>
            {accountType === 'free' ? 'Free' : 
             accountType === 'discounted' ? 'Premium (Discounted)' : 'Premium'}
          </Text>
          {user?.discountVerified && (
            <Ionicons name="shield-checkmark" size={16} color="#059669" />
          )}
        </View>
      </View>

      {/* Usage Stats */}
      <View style={styles.statsContainer}>
        <Text style={styles.sectionTitle}>Your Usage</Text>
        <View style={styles.statsGrid}>
          <StatsCard 
            label="Playlists" 
            value={0} // TODO: Get actual count
            limit={limits.maxPlaylists}
          />
          <StatsCard 
            label="Mix Presets" 
            value={0} // TODO: Get actual count
            limit={limits.maxMixPresets}
          />
          <StatsCard 
            label="Daily Drops" 
            value={0} // TODO: Get actual count
            limit={limits.maxDailyDrops}
          />
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        
        <QuickAction
          icon="play-circle"
          title="Start a Mix"
          subtitle="Create a collaborative session"
          onPress={() => navigation.navigate('Mix')}
        />
        
        <QuickAction
          icon="musical-notes"
          title="Create Playlist"
          subtitle="Build your collection"
          onPress={() => {}}
          locked={false} // TODO: Check actual limit
        />
        
        <QuickAction
          icon="settings"
          title="Mix Presets"
          subtitle="Set up conditional tracks"
          onPress={() => {}}
          locked={false} // TODO: Check actual limit
        />
        
        <QuickAction
          icon="shuffle"
          title="Advanced Shuffle"
          subtitle="Shuffle by Song or Vibe"
          onPress={() => {}}
          locked={!limits.shuffleModes.includes('song')}
        />
      </View>

      {/* Recent Activity */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <View style={styles.emptyState}>
          <Ionicons name="musical-note" size={48} color="#666" />
          <Text style={styles.emptyStateText}>No recent activity</Text>
          <Text style={styles.emptyStateSubtext}>
            Start listening to see your activity here
          </Text>
        </View>
      </View>

      {/* Ads Section (Free Users Only) */}
      {limits.hasAds && (
        <View style={styles.adSection}>
          <Text style={styles.adLabel}>Advertisement</Text>
          <View style={styles.adPlaceholder}>
            <Text style={styles.adText}>Ad Space</Text>
            <Text style={styles.adSubtext}>Remove ads with Premium</Text>
          </View>
        </View>
      )}
    </ScrollView>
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
    padding: 20,
    paddingTop: 10,
  },
  greeting: {
    fontSize: 16,
    color: '#888',
  },
  username: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  upgradeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6366f1',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 10,
  },
  upgradeButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  settingsButton: {
    padding: 8,
  },
  accountStatus: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  accountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  accountType: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginRight: 6,
  },
  statsContainer: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statsCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 5,
  },
  statsValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6366f1',
  },
  statsLimit: {
    fontSize: 14,
    color: '#888',
  },
  statsLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  quickAction: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
  },
  lockedAction: {
    opacity: 0.6,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
    position: 'relative',
  },
  lockIcon: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#666',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 2,
  },
  actionSubtitle: {
    fontSize: 14,
    color: '#888',
  },
  lockedText: {
    color: '#666',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#888',
    marginTop: 10,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  adSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  adLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  adPlaceholder: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
    borderStyle: 'dashed',
  },
  adText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  adSubtext: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
});

export default HomeScreen;
