import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../store/authStore';
import { useNavigation } from '@react-navigation/native';

const SettingsScreen = () => {
  const navigation = useNavigation();
  const { user, signOut } = useAuthStore();

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Sign Out', 
          style: 'destructive',
          onPress: () => signOut()
        }
      ]
    );
  };

  const SettingItem = ({ 
    icon, 
    title, 
    subtitle, 
    onPress,
    showArrow = true,
    danger = false 
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle?: string;
    onPress: () => void;
    showArrow?: boolean;
    danger?: boolean;
  }) => (
    <TouchableOpacity 
      style={styles.settingItem} 
      onPress={onPress}
    >
      <View style={styles.settingIcon}>
        <Ionicons 
          name={icon} 
          size={20} 
          color={danger ? "#dc2626" : "#6366f1"} 
        />
      </View>
      <View style={styles.settingContent}>
        <Text style={[styles.settingTitle, danger && styles.dangerText]}>
          {title}
        </Text>
        {subtitle && (
          <Text style={styles.settingSubtitle}>{subtitle}</Text>
        )}
      </View>
      {showArrow && (
        <Ionicons name="chevron-forward" size={20} color="#666" />
      )}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Account Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        
        <SettingItem
          icon="person"
          title="Account Settings"
          subtitle="Manage your account details"
          onPress={() => navigation.navigate('Account' as never)}
        />
        
        <SettingItem
          icon="diamond"
          title="Upgrade to Premium"
          subtitle="Unlock all features"
          onPress={() => navigation.navigate('Upgrade' as never)}
        />
      </View>

      {/* Profile Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Profile</Text>
        
        <SettingItem
          icon="create"
          title="Edit Profile"
          subtitle="Update your profile information"
          onPress={() => {}}
        />
        
        <SettingItem
          icon="eye"
          title="Privacy Settings"
          subtitle="Control who can see your content"
          onPress={() => {}}
        />
        
        <SettingItem
          icon="musical-note"
          title="Profile Song"
          subtitle="Set your signature track"
          onPress={() => {}}
        />
      </View>

      {/* App Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>App Settings</Text>
        
        <SettingItem
          icon="notifications"
          title="Notifications"
          subtitle="Manage your notification preferences"
          onPress={() => {}}
        />
        
        <SettingItem
          icon="download"
          title="Download Quality"
          subtitle="Choose audio quality for downloads"
          onPress={() => {}}
        />
        
        <SettingItem
          icon="color-palette"
          title="Theme"
          subtitle="Customize app appearance"
          onPress={() => {}}
        />
      </View>

      {/* Mix Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Mix Settings</Text>
        
        <SettingItem
          icon="settings"
          title="Default Mix Settings"
          subtitle="Set your preferred Mix defaults"
          onPress={() => {}}
        />
        
        <SettingItem
          icon="play"
          title="Mix Presets"
          subtitle="Manage your conditional tracks"
          onPress={() => {}}
        />
      </View>

      {/* Support */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Support</Text>
        
        <SettingItem
          icon="help-circle"
          title="Help & FAQ"
          subtitle="Get help and find answers"
          onPress={() => {}}
        />
        
        <SettingItem
          icon="mail"
          title="Contact Support"
          subtitle="Reach out to our team"
          onPress={() => {}}
        />
        
        <SettingItem
          icon="star"
          title="Rate App"
          subtitle="Leave a review in the App Store"
          onPress={() => {}}
        />
      </View>

      {/* Legal */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Legal</Text>
        
        <SettingItem
          icon="document-text"
          title="Terms of Service"
          subtitle="Read our terms and conditions"
          onPress={() => {}}
        />
        
        <SettingItem
          icon="shield"
          title="Privacy Policy"
          subtitle="Learn about data usage"
          onPress={() => {}}
        />
        
        <SettingItem
          icon="information-circle"
          title="About"
          subtitle="App version and info"
          onPress={() => {}}
        />
      </View>

      {/* Sign Out */}
      <View style={styles.section}>
        <SettingItem
          icon="log-out"
          title="Sign Out"
          onPress={handleSignOut}
          showArrow={false}
          danger
        />
      </View>

      {/* Version Info */}
      <View style={styles.versionInfo}>
        <Text style={styles.versionText}>Wavelength v1.0.0</Text>
        <Text style={styles.versionSubtext}>
          Build 1 • {user?.accountType === 'free' ? 'Free' : 'Premium'}
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 15,
    marginBottom: 8,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#333',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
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
  settingSubtitle: {
    fontSize: 14,
    color: '#888',
  },
  dangerText: {
    color: '#dc2626',
  },
  versionInfo: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingBottom: 40,
  },
  versionText: {
    fontSize: 14,
    color: '#888',
    fontWeight: '600',
  },
  versionSubtext: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
});

export default SettingsScreen;
