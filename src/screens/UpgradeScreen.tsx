import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation } from '@react-navigation/native';
import { RouteProp } from '@react-navigation/native';
import { useAuthStore } from '../store/authStore';
import { PaymentService, VerificationService } from '../services/paymentService';
import { PRICING } from '../types';
import { RootStackParamList } from '../navigation/AppNavigator';

type UpgradeScreenRouteProp = RouteProp<RootStackParamList, 'Upgrade'>;

const UpgradeScreen = () => {
  const route = useRoute<UpgradeScreenRouteProp>();
  const navigation = useNavigation();
  const { user, upgradeAccount } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const feature = route.params?.feature;
  const isDiscountEligible = user?.discountVerified;
  const basePrice = PRICING.premium.basePrice;
  const discountedPrice = PaymentService.getPricing('discounted');

  const handleUpgrade = async (accountType: 'premium' | 'discounted') => {
    if (!user) return;

    try {
      setLoading(true);
      
      // Create checkout session
      const checkoutUrl = await PaymentService.createCheckoutSession(
        user.stripeCustomerId || '',
        'price_premium_monthly', // Replace with actual Stripe price ID
        accountType === 'discounted'
      );

      // Open Stripe checkout
      await PaymentService.openCheckout(checkoutUrl);
      
    } catch (error) {
      Alert.alert('Error', 'Failed to start checkout process');
      console.error('Checkout error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerification = async () => {
    if (!user) return;

    try {
      setVerifying(true);
      
      // Start ID.me verification
      const verificationUrl = await VerificationService.startVerification(user.uid);
      await VerificationService.openVerification(verificationUrl);
      
    } catch (error) {
      Alert.alert('Error', 'Failed to start verification process');
      console.error('Verification error:', error);
    } finally {
      setVerifying(false);
    }
  };

  const FeatureItem = ({ icon, title, description }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    description: string;
  }) => (
    <View style={styles.featureItem}>
      <Ionicons name={icon} size={24} color="#6366f1" />
      <View style={styles.featureText}>
        <Text style={styles.featureTitle}>{title}</Text>
        <Text style={styles.featureDescription}>{description}</Text>
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <LinearGradient
        colors={['#1a1a2e', '#16213e']}
        style={styles.gradient}
      >
        {/* Header */}
        <View style={styles.header}>
          <Ionicons name="diamond" size={60} color="#6366f1" />
          <Text style={styles.title}>Upgrade to Premium</Text>
          {feature && (
            <Text style={styles.subtitle}>
              Unlock {feature} and much more
            </Text>
          )}
        </View>

        {/* Pricing Cards */}
        <View style={styles.pricingContainer}>
          {/* Discount Card (if eligible) */}
          {isDiscountEligible && (
            <View style={[styles.pricingCard, styles.discountCard]}>
              <View style={styles.discountBadge}>
                <Text style={styles.discountBadgeText}>10% OFF</Text>
              </View>
              <Text style={styles.pricingTitle}>Premium (Discounted)</Text>
              <Text style={styles.pricingPrice}>
                {PaymentService.formatPrice(discountedPrice)}/month
              </Text>
              <Text style={styles.pricingOriginal}>
                {PaymentService.formatPrice(basePrice)}/month
              </Text>
              <TouchableOpacity
                style={[styles.upgradeButton, styles.discountButton]}
                onPress={() => handleUpgrade('discounted')}
                disabled={loading}
              >
                <Text style={styles.upgradeButtonText}>
                  {loading ? 'Processing...' : 'Upgrade Now'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Regular Premium Card */}
          <View style={styles.pricingCard}>
            <Text style={styles.pricingTitle}>Premium</Text>
            <Text style={styles.pricingPrice}>
              {PaymentService.formatPrice(basePrice)}/month
            </Text>
            <TouchableOpacity
              style={styles.upgradeButton}
              onPress={() => handleUpgrade('premium')}
              disabled={loading}
            >
              <Text style={styles.upgradeButtonText}>
                {loading ? 'Processing...' : 'Upgrade Now'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Verification Section */}
        {!isDiscountEligible && (
          <View style={styles.verificationSection}>
            <Text style={styles.verificationTitle}>
              Military & Healthcare Discount
            </Text>
            <Text style={styles.verificationDescription}>
              Get 10% off with verified military or healthcare professional status
            </Text>
            <TouchableOpacity
              style={styles.verificationButton}
              onPress={handleVerification}
              disabled={verifying}
            >
              <Ionicons name="shield-checkmark" size={20} color="#6366f1" />
              <Text style={styles.verificationButtonText}>
                {verifying ? 'Verifying...' : 'Verify Status'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Features List */}
        <View style={styles.featuresContainer}>
          <Text style={styles.featuresTitle}>Premium Features</Text>
          
          <FeatureItem
            icon="infinite"
            title="Unlimited Everything"
            description="Unlimited playlists, Mix Presets, and Song Drops"
          />
          
          <FeatureItem
            icon="shuffle"
            title="Advanced Shuffle Modes"
            description="Shuffle by Song and Shuffle by Vibe unlocked"
          />
          
          <FeatureItem
            icon="people"
            title="Full Mix Controls"
            description="Create private Mix sessions with full host controls"
          />
          
          <FeatureItem
            icon="musical-notes"
            title="Profile Song"
            description="Add a signature song to your profile"
          />
          
          <FeatureItem
            icon="search"
            title="Priority Search"
            description="Enhanced search results and early access to new sources"
          />
          
          <FeatureItem
            icon="ban"
            title="Ad-Free Experience"
            description="Enjoy Wavelength without any interruptions"
          />
        </View>

        {/* Free vs Premium Comparison */}
        <View style={styles.comparisonContainer}>
          <Text style={styles.comparisonTitle}>Free vs Premium</Text>
          
          <View style={styles.comparisonRow}>
            <Text style={styles.comparisonFeature}>Playlists</Text>
            <Text style={styles.comparisonFree}>3</Text>
            <Text style={styles.comparisonPremium}>Unlimited</Text>
          </View>
          
          <View style={styles.comparisonRow}>
            <Text style={styles.comparisonFeature}>Mix Presets</Text>
            <Text style={styles.comparisonFree}>2</Text>
            <Text style={styles.comparisonPremium}>Unlimited</Text>
          </View>
          
          <View style={styles.comparisonRow}>
            <Text style={styles.comparisonFeature}>Daily Drops</Text>
            <Text style={styles.comparisonFree}>10</Text>
            <Text style={styles.comparisonPremium}>Unlimited</Text>
          </View>
          
          <View style={styles.comparisonRow}>
            <Text style={styles.comparisonFeature}>Shuffle Modes</Text>
            <Text style={styles.comparisonFree}>Real only</Text>
            <Text style={styles.comparisonPremium}>All modes</Text>
          </View>
        </View>
      </LinearGradient>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  gradient: {
    flex: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#888',
    marginTop: 5,
    textAlign: 'center',
  },
  pricingContainer: {
    marginBottom: 30,
  },
  pricingCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 20,
    marginBottom: 15,
    alignItems: 'center',
  },
  discountCard: {
    borderWidth: 2,
    borderColor: '#6366f1',
    position: 'relative',
  },
  discountBadge: {
    position: 'absolute',
    top: -10,
    right: 20,
    backgroundColor: '#6366f1',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  discountBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  pricingTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  pricingPrice: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#6366f1',
    marginBottom: 4,
  },
  pricingOriginal: {
    fontSize: 16,
    color: '#888',
    textDecorationLine: 'line-through',
    marginBottom: 15,
  },
  upgradeButton: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  discountButton: {
    backgroundColor: '#059669',
  },
  upgradeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  verificationSection: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 20,
    marginBottom: 30,
    alignItems: 'center',
  },
  verificationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  verificationDescription: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginBottom: 15,
  },
  verificationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#333',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  verificationButtonText: {
    color: '#6366f1',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  featuresContainer: {
    marginBottom: 30,
  },
  featuresTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  featureText: {
    marginLeft: 15,
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 2,
  },
  featureDescription: {
    fontSize: 14,
    color: '#888',
  },
  comparisonContainer: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 20,
  },
  comparisonTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
    textAlign: 'center',
  },
  comparisonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  comparisonFeature: {
    flex: 1,
    fontSize: 14,
    color: '#fff',
  },
  comparisonFree: {
    width: 60,
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
  comparisonPremium: {
    width: 80,
    fontSize: 14,
    color: '#6366f1',
    textAlign: 'center',
    fontWeight: '600',
  },
});

export default UpgradeScreen;
