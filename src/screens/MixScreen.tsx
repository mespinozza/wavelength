import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFeatureGate } from '../services/featureGateService';
import { useNavigation } from '@react-navigation/native';

const MixScreen = () => {
  const navigation = useNavigation();
  const { canPerformAction, getFeatureGateProps } = useFeatureGate();
  const [isHost, setIsHost] = useState(true);
  const [mixSettings, setMixSettings] = useState({
    allowOutsidePresets: false,
    lockQueue: false,
  });

  const canLockQueue = canPerformAction('canLockQueue');
  const canUseOutsidePresets = canPerformAction('canUseOutsidePresets');

  const SettingToggle = ({ 
    icon, 
    title, 
    description, 
    value, 
    onToggle,
    locked = false 
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    description: string;
    value: boolean;
    onToggle: () => void;
    locked?: boolean;
  }) => (
    <TouchableOpacity 
      style={[styles.settingItem, locked && styles.settingItemLocked]}
      onPress={locked ? undefined : onToggle}
    >
      <View style={styles.settingIcon}>
        <Ionicons name={icon} size={20} color={locked ? "#666" : "#6366f1"} />
        {locked && (
          <View style={styles.lockOverlay}>
            <Ionicons name="lock-closed" size={10} color="#fff" />
          </View>
        )}
      </View>
      <View style={styles.settingContent}>
        <Text style={[styles.settingTitle, locked && styles.settingTitleLocked]}>
          {title}
        </Text>
        <Text style={[styles.settingDescription, locked && styles.settingDescriptionLocked]}>
          {description}
        </Text>
      </View>
      <View style={[
        styles.toggle, 
        value && !locked && styles.toggleActive,
        locked && styles.toggleLocked
      ]}>
        <View style={[
          styles.toggleButton, 
          value && !locked && styles.toggleButtonActive
        ]} />
      </View>
    </TouchableOpacity>
  );

  const QueueItem = ({ title, artist, addedBy }: {
    title: string;
    artist: string;
    addedBy: string;
  }) => (
    <View style={styles.queueItem}>
      <View style={styles.queueItemContent}>
        <Text style={styles.queueItemTitle}>{title}</Text>
        <Text style={styles.queueItemArtist}>{artist}</Text>
        <Text style={styles.queueItemAddedBy}>Added by {addedBy}</Text>
      </View>
      {isHost && (
        <TouchableOpacity style={styles.queueItemAction}>
          <Ionicons name="reorder-three" size={20} color="#666" />
        </TouchableOpacity>
      )}
    </View>
  );

  const createMix = () => {
    Alert.alert(
      'Create Mix',
      'This would create a new Mix session with the current settings.',
      [{ text: 'OK' }]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Mix Session</Text>
        <Text style={styles.subtitle}>
          {isHost ? 'Host Controls' : 'Participant View'}
        </Text>
      </View>

      {/* Mix Code */}
      <View style={styles.mixCodeContainer}>
        <Text style={styles.mixCodeLabel}>Mix Code</Text>
        <View style={styles.mixCode}>
          <Text style={styles.mixCodeText}>WAVE123</Text>
          <TouchableOpacity style={styles.shareButton}>
            <Ionicons name="share" size={20} color="#6366f1" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Host Settings */}
      {isHost && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Host Settings</Text>
          
          <SettingToggle
            icon="settings"
            title="Allow Outside Presets"
            description="Let participants use their Mix Presets"
            value={mixSettings.allowOutsidePresets}
            onToggle={() => setMixSettings(prev => ({
              ...prev,
              allowOutsidePresets: !prev.allowOutsidePresets
            }))}
            locked={!canUseOutsidePresets}
          />
          
          <SettingToggle
            icon="lock-closed"
            title="Lock Queue"
            description="Only host can reorder the queue"
            value={mixSettings.lockQueue}
            onToggle={() => setMixSettings(prev => ({
              ...prev,
              lockQueue: !prev.lockQueue
            }))}
            locked={!canLockQueue}
          />

          {(!canLockQueue || !canUseOutsidePresets) && (
            <TouchableOpacity 
              style={styles.upgradePrompt}
              onPress={() => navigation.navigate('Upgrade' as never, { feature: 'Mix controls' })}
            >
              <Ionicons name="diamond" size={16} color="#6366f1" />
              <Text style={styles.upgradePromptText}>
                Upgrade to Premium for full Mix controls
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Participants */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Participants (3)</Text>
        
        <View style={styles.participantsList}>
          <View style={styles.participant}>
            <View style={styles.participantAvatar}>
              <Ionicons name="person" size={16} color="#6366f1" />
            </View>
            <Text style={styles.participantName}>You (Host)</Text>
            <View style={styles.hostBadge}>
              <Text style={styles.hostBadgeText}>HOST</Text>
            </View>
          </View>
          
          <View style={styles.participant}>
            <View style={styles.participantAvatar}>
              <Ionicons name="person" size={16} color="#888" />
            </View>
            <Text style={styles.participantName}>musiclover42</Text>
          </View>
          
          <View style={styles.participant}>
            <View style={styles.participantAvatar}>
              <Ionicons name="person" size={16} color="#888" />
            </View>
            <Text style={styles.participantName}>djbeats</Text>
          </View>
        </View>
      </View>

      {/* Queue */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Queue (5 songs)</Text>
          <TouchableOpacity style={styles.addButton}>
            <Ionicons name="add" size={20} color="#6366f1" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.queue}>
          <QueueItem 
            title="Example Song 1"
            artist="Artist Name"
            addedBy="You"
          />
          <QueueItem 
            title="Example Song 2"
            artist="Another Artist"
            addedBy="musiclover42"
          />
          <QueueItem 
            title="Example Song 3"
            artist="Cool Artist"
            addedBy="djbeats"
          />
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="search" size={20} color="#fff" />
          <Text style={styles.actionButtonText}>Search & Add</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.actionButton, styles.dangerButton]}>
          <Ionicons name="exit" size={20} color="#fff" />
          <Text style={styles.actionButtonText}>Leave Mix</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
  },
  mixCodeContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  mixCodeLabel: {
    fontSize: 14,
    color: '#888',
    marginBottom: 8,
  },
  mixCode: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 15,
  },
  mixCodeText: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6366f1',
    letterSpacing: 2,
  },
  shareButton: {
    padding: 5,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
  },
  settingItemLocked: {
    opacity: 0.6,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    position: 'relative',
  },
  lockOverlay: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#666',
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 2,
  },
  settingTitleLocked: {
    color: '#666',
  },
  settingDescription: {
    fontSize: 14,
    color: '#888',
  },
  settingDescriptionLocked: {
    color: '#666',
  },
  toggle: {
    width: 44,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#333',
    padding: 2,
    justifyContent: 'center',
  },
  toggleActive: {
    backgroundColor: '#6366f1',
  },
  toggleLocked: {
    backgroundColor: '#222',
  },
  toggleButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#fff',
    transform: [{ translateX: 0 }],
  },
  toggleButtonActive: {
    transform: [{ translateX: 20 }],
  },
  upgradePrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 12,
    marginTop: 10,
  },
  upgradePromptText: {
    color: '#6366f1',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  participantsList: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    overflow: 'hidden',
  },
  participant: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  participantAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  participantName: {
    flex: 1,
    fontSize: 14,
    color: '#fff',
  },
  hostBadge: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  hostBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  queue: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    overflow: 'hidden',
  },
  queueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  queueItemContent: {
    flex: 1,
  },
  queueItemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 2,
  },
  queueItemArtist: {
    fontSize: 12,
    color: '#888',
    marginBottom: 2,
  },
  queueItemAddedBy: {
    fontSize: 10,
    color: '#666',
  },
  queueItemAction: {
    padding: 8,
  },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 10,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6366f1',
    borderRadius: 12,
    padding: 15,
  },
  dangerButton: {
    backgroundColor: '#dc2626',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default MixScreen;
