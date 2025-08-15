import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../store/authStore';
import { useFeatureGate } from '../services/featureGateService';

const PremiumScreen = () => {
  const user = useAuthStore((state) => state.user);
  const { getUpgradeMessage } = useFeatureGate();

  const features = [
    {
      icon: 'infinite-outline',
      title: 'Unlimited Everything',
      description: 'Mix sessions, playlists, presets, and song drops',
      free: 'Limited',
      premium: 'Unlimited',
    },
    {
      icon: 'shuffle-outline',
      title: 'All Shuffle Modes',
      description: 'Real, by Song, and by Vibe shuffling',
      free: 'Real Shuffle only',
      premium: 'All modes',
    },
    {
      icon: 'color-palette-outline',
      title: 'Full Customization',
      description: 'Avatar, banner, profile song, themes',
      free: 'Basic customization',
      premium: 'Full customization',
    },
    {
      icon: 'eye-outline',
      title: 'Preview & Priority',
      description: 'Search preview and early access to new music',
      free: 'Standard search',
      premium: 'Priority access',
    },
    {
      icon: 'shield-outline',
      title: 'Ad-Free Experience',
      description: 'No interruptions, pure music',
      free: 'Light ads',
      premium: 'Ad-free',
    },
    {
      icon: 'settings-outline',
      title: 'Host Controls',
      description: 'Lock queue, outside presets toggle',
      free: 'Basic controls',
      premium: 'Full controls',
    },
  ];

  const handleUpgrade = () => {
    // Navigate to Stripe checkout or payment flow
    console.log('Starting upgrade process...');
    // This will integrate with your existing Stripe flow
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#6366f1', '#8b5cf6', '#a855f7']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Ionicons name="diamond" size={48} color="#fff" />
          <Text style={styles.headerTitle}>Wavelength Premium</Text>
          <Text style={styles.headerSubtitle}>
            Unlock the full potential of music mixing
          </Text>
        </View>
      </LinearGradient>

      {/* Pricing */}
      <View style={styles.pricingSection}>
        <View style={styles.pricingCard}>
          <Text style={styles.pricingTitle}>Premium</Text>
          <View style={styles.priceContainer}>
            <Text style={styles.price}>$11.49</Text>
            <Text style={styles.pricePeriod}>/month</Text>
          </View>
          
          {user?.discountVerified && (
            <View style={styles.discountBadge}>
              <Ionicons name="shield-checkmark" size={16} color="#22c55e" />
              <Text style={styles.discountText}>10% off - $10.34/month</Text>
            </View>
          )}
        </View>
      </View>

      {/* Features Comparison */}
      <View style={styles.featuresSection}>
        <Text style={styles.sectionTitle}>Features Comparison</Text>
        
        {features.map((feature, index) => (
          <View key={index} style={styles.featureRow}>
            <View style={styles.featureInfo}>
              <Ionicons name={feature.icon} size={24} color="#6366f1" />
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDescription}>{feature.description}</Text>
              </View>
            </View>
            
            <View style={styles.comparisonContainer}>
              <View style={styles.comparisonColumn}>
                <Text style={styles.comparisonHeader}>Free</Text>
                <Text style={styles.freeText}>{feature.free}</Text>
              </View>
              <View style={styles.comparisonColumn}>
                <Text style={styles.comparisonHeader}>Premium</Text>
                <Text style={styles.premiumText}>{feature.premium}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>

      {/* CTA Section */}
      <View style={styles.ctaSection}>
        <TouchableOpacity style={styles.upgradeButton} onPress={handleUpgrade}>
          <LinearGradient
            colors={['#6366f1', '#8b5cf6']}
            style={styles.upgradeButtonGradient}
          >
            <Ionicons name="diamond" size={20} color="#fff" />
            <Text style={styles.upgradeButtonText}>
              {user?.discountVerified ? 'Upgrade with 10% Off' : 'Upgrade to Premium'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
        
        <Text style={styles.ctaSubtext}>
          Cancel anytime • Start your premium experience now
        </Text>
      </View>

      {/* Benefits */}
      <View style={styles.benefitsSection}>
        <Text style={styles.sectionTitle}>Why Premium?</Text>
        
        <View style={styles.benefitItem}>
          <Ionicons name="checkmark-circle" size={24} color="#22c55e" />
          <Text style={styles.benefitText}>
            Create unlimited mix sessions with friends
          </Text>
        </View>
        
        <View style={styles.benefitItem}>
          <Ionicons name="checkmark-circle" size={24} color="#22c55e" />
          <Text style={styles.benefitText}>
            Build unlimited playlists and presets
          </Text>
        </View>
        
        <View style={styles.benefitItem}>
          <Ionicons name="checkmark-circle" size={24} color="#22c55e" />
          <Text style={styles.benefitText}>
            Access advanced shuffle algorithms
          </Text>
        </View>
        
        <View style={styles.benefitItem}>
          <Ionicons name="checkmark-circle" size={24} color="#22c55e" />
          <Text style={styles.benefitText}>
            Enjoy ad-free music streaming
          </Text>
        </View>
      </View>
      </ScrollView>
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
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  headerContent: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 16,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#f8fafc',
    textAlign: 'center',
    opacity: 0.9,
  },
  pricingSection: {
    padding: 20,
  },
  pricingCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#6366f1',
  },
  pricingTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 12,
  },
  price: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#6366f1',
  },
  pricePeriod: {
    fontSize: 16,
    color: '#888',
    marginLeft: 4,
  },
  discountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#22c55e',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  discountText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  featuresSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 24,
  },
  featureRow: {
    marginBottom: 24,
  },
  featureInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureText: {
    flex: 1,
    marginLeft: 12,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: '#888',
  },
  comparisonContainer: {
    flexDirection: 'row',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
  },
  comparisonColumn: {
    flex: 1,
    alignItems: 'center',
  },
  comparisonHeader: {
    fontSize: 12,
    fontWeight: '600',
    color: '#888',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  freeText: {
    fontSize: 14,
    color: '#ef4444',
    textAlign: 'center',
  },
  premiumText: {
    fontSize: 14,
    color: '#22c55e',
    textAlign: 'center',
    fontWeight: '600',
  },
  ctaSection: {
    padding: 20,
    alignItems: 'center',
  },
  upgradeButton: {
    width: '100%',
    marginBottom: 12,
  },
  upgradeButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
  },
  upgradeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  ctaSubtext: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
  benefitsSection: {
    padding: 20,
    paddingBottom: 100, // Extra padding for tab bar
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  benefitText: {
    fontSize: 16,
    color: '#fff',
    marginLeft: 12,
    flex: 1,
  },
});

export default PremiumScreen;
