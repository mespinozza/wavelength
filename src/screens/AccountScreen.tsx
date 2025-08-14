import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../store/authStore';
import { useFeatureGate } from '../services/featureGateService';
import { PaymentService } from '../services/paymentService';
import { useNavigation } from '@react-navigation/native';

const AccountScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const { isPremium, accountType, limits } = useFeatureGate();

  if (!user) return null;

  const AccountInfo = ({ label, value }: { label: string; value: string }) => (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );

  const PlanFeature = ({ 
    title, 
    freeLimit, 
    premiumLimit, 
    current 
  }: {
    title: string;
    freeLimit: string | number;
    premiumLimit: string | number;
    current?: number;
  }) => (
    <View style={styles.featureRow}>
      <Text style={styles.featureTitle}>{title}</Text>
      <View style={styles.featureLimits}>
        <View style={styles.limitColumn}>
          <Text style={styles.limitHeader}>Free</Text>
          <Text style={[
            styles.limitValue,
            accountType === 'free' && styles.currentPlan
          ]}>
            {freeLimit}
          </Text>
        </View>
        <View style={styles.limitColumn}>
          <Text style={styles.limitHeader}>Premium</Text>
          <Text style={[
            styles.limitValue,
            isPremium && styles.currentPlan
          ]}>
            {premiumLimit}
          </Text>
        </View>
        {current !== undefined && (
          <View style={styles.limitColumn}>
            <Text style={styles.limitHeader}>Current</Text>
            <Text style={styles.currentValue}>{current}</Text>
          </View>
        )}
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Account Status */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account Status</Text>
        
        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <View style={styles.planBadge}>
              <Ionicons 
                name={isPremium ? "diamond" : "person"} 
                size={16} 
                color={isPremium ? "#6366f1" : "#888"} 
              />
              <Text style={styles.planText}>
                {accountType === 'free' ? 'Free Plan' : 
                 accountType === 'discounted' ? 'Premium (Discounted)' : 'Premium Plan'}
              </Text>
            </View>
            
            {user.discountVerified && (
              <View style={styles.verifiedBadge}>
                <Ionicons name="shield-checkmark" size={14} color="#059669" />
                <Text style={styles.verifiedText}>Verified</Text>
              </View>
            )}
          </View>

          {isPremium ? (
            <Text style={styles.statusDescription}>
              You have access to all Premium features
            </Text>
          ) : (
            <View>
              <Text style={styles.statusDescription}>
                Upgrade to Premium for unlimited access
              </Text>
              <TouchableOpacity 
                style={styles.upgradeButton}
                onPress={() => navigation.navigate('Upgrade' as never)}
              >
                <Ionicons name="diamond" size={16} color="#fff" />
                <Text style={styles.upgradeButtonText}>
                  Upgrade Now - {PaymentService.formatPrice(
                    user.discountVerified ? 
                    PaymentService.getPricing('discounted') : 
                    PaymentService.getPricing('premium')
                  )}/month
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>

      {/* Account Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account Information</Text>
        
        <View style={styles.infoCard}>
          <AccountInfo label="Username" value={`@${user.handle}`} />
          <AccountInfo label="Email" value={user.email} />
          <AccountInfo label="Member Since" value={user.createdAt.toLocaleDateString()} />
          {user.stripeCustomerId && (
            <AccountInfo label="Customer ID" value={user.stripeCustomerId} />
          )}
        </View>
      </View>

      {/* Plan Comparison */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Plan Features</Text>
        
        <View style={styles.comparisonCard}>
          <PlanFeature
            title="Playlists"
            freeLimit="3"
            premiumLimit="Unlimited"
            current={0} // TODO: Get actual count
          />
          
          <PlanFeature
            title="Mix Presets"
            freeLimit="2"
            premiumLimit="Unlimited"
            current={0} // TODO: Get actual count
          />
          
          <PlanFeature
            title="Daily Drops"
            freeLimit="10"
            premiumLimit="Unlimited"
            current={0} // TODO: Get actual count
          />
          
          <PlanFeature
            title="Shuffle Modes"
            freeLimit="Real only"
            premiumLimit="All modes"
          />
          
          <PlanFeature
            title="Mix Controls"
            freeLimit="Basic"
            premiumLimit="Full control"
          />
          
          <PlanFeature
            title="Ads"
            freeLimit="Yes"
            premiumLimit="None"
          />
        </View>
      </View>

      {/* Billing Information */}
      {isPremium && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Billing</Text>
          
          <View style={styles.billingCard}>
            <View style={styles.billingRow}>
              <Text style={styles.billingLabel}>Current Plan</Text>
              <Text style={styles.billingValue}>
                {accountType === 'discounted' ? 'Premium (Discounted)' : 'Premium'}
              </Text>
            </View>
            
            <View style={styles.billingRow}>
              <Text style={styles.billingLabel}>Monthly Cost</Text>
              <Text style={styles.billingValue}>
                {PaymentService.formatPrice(
                  PaymentService.getPricing(accountType as 'premium' | 'discounted')
                )}
              </Text>
            </View>
            
            <View style={styles.billingRow}>
              <Text style={styles.billingLabel}>Status</Text>
              <Text style={[
                styles.billingValue,
                user.subscriptionStatus === 'active' && styles.activeStatus
              ]}>
                {user.subscriptionStatus || 'Active'}
              </Text>
            </View>

            <TouchableOpacity style={styles.manageBillingButton}>
              <Text style={styles.manageBillingText}>Manage Billing</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Verification Section */}
      {!user.discountVerified && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Discount Eligibility</Text>
          
          <View style={styles.verificationCard}>
            <Ionicons name="shield-checkmark" size={32} color="#6366f1" />
            <Text style={styles.verificationTitle}>
              Military & Healthcare Discount
            </Text>
            <Text style={styles.verificationDescription}>
              Get 10% off Premium with verified military or healthcare professional status
            </Text>
            
            <TouchableOpacity style={styles.verifyButton}>
              <Text style={styles.verifyButtonText}>Verify Status</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Account Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account Actions</Text>
        
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="download" size={20} color="#6366f1" />
          <Text style={styles.actionButtonText}>Export Data</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="trash" size={20} color="#dc2626" />
          <Text style={[styles.actionButtonText, styles.dangerText]}>
            Delete Account
          </Text>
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
  section: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  statusCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    padding: 20,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  planBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#333',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  planText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#059669',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  verifiedText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 4,
  },
  statusDescription: {
    fontSize: 14,
    color: '#888',
    marginBottom: 15,
  },
  upgradeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6366f1',
    borderRadius: 12,
    padding: 12,
  },
  upgradeButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  infoCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  infoLabel: {
    fontSize: 14,
    color: '#888',
  },
  infoValue: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
  },
  comparisonCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    overflow: 'hidden',
  },
  featureRow: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  featureTitle: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
    marginBottom: 8,
  },
  featureLimits: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  limitColumn: {
    flex: 1,
    alignItems: 'center',
  },
  limitHeader: {
    fontSize: 10,
    color: '#666',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  limitValue: {
    fontSize: 12,
    color: '#888',
  },
  currentPlan: {
    color: '#6366f1',
    fontWeight: '600',
  },
  currentValue: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  billingCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 15,
  },
  billingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  billingLabel: {
    fontSize: 14,
    color: '#888',
  },
  billingValue: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
  },
  activeStatus: {
    color: '#059669',
  },
  manageBillingButton: {
    backgroundColor: '#333',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  manageBillingText: {
    color: '#6366f1',
    fontSize: 14,
    fontWeight: '600',
  },
  verificationCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  verificationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 10,
    marginBottom: 8,
  },
  verificationDescription: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginBottom: 15,
  },
  verifyButton: {
    backgroundColor: '#6366f1',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 15,
    marginBottom: 8,
  },
  actionButtonText: {
    fontSize: 16,
    color: '#fff',
    marginLeft: 12,
  },
  dangerText: {
    color: '#dc2626',
  },
});

export default AccountScreen;
