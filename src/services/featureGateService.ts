import { AccountType, FREEMIUM_LIMITS, FreemiumLimits } from '../types';
import { useAuthStore } from '../store/authStore';

export class FeatureGateService {
  // Get feature limits for current user
  static getCurrentLimits(): FreemiumLimits {
    const user = useAuthStore.getState().user;
    if (!user) return FREEMIUM_LIMITS.free;
    
    return FREEMIUM_LIMITS[user.accountType];
  }

  // Check if user can perform an action
  static canPerformAction(action: keyof FreemiumLimits): boolean {
    const limits = this.getCurrentLimits();
    
    switch (action) {
      case 'canCreatePrivateMix':
        return limits.canCreatePrivateMix;
      case 'canLockQueue':
        return limits.canLockQueue;
      case 'canUseOutsidePresets':
        return limits.canUseOutsidePresets;
      case 'hasAds':
        return limits.hasAds;
      default:
        return true;
    }
  }

  // Check if user can create more of a limited resource
  static async canCreateMore(
    resourceType: 'playlist' | 'mixPreset' | 'dailyDrop',
    currentCount: number
  ): Promise<boolean> {
    const limits = this.getCurrentLimits();
    
    switch (resourceType) {
      case 'playlist':
        return currentCount < limits.maxPlaylists;
      case 'mixPreset':
        return currentCount < limits.maxMixPresets;
      case 'dailyDrop':
        return currentCount < limits.maxDailyDrops;
      default:
        return false;
    }
  }

  // Check if shuffle mode is available
  static isShuffleModeAvailable(mode: 'real' | 'song' | 'vibe'): boolean {
    const limits = this.getCurrentLimits();
    return limits.shuffleModes.includes(mode);
  }

  // Get upgrade message for locked features
  static getUpgradeMessage(feature: string): string {
    const user = useAuthStore.getState().user;
    const isDiscountEligible = user?.discountVerified;
    
    const baseMessage = `Upgrade to Premium to unlock ${feature}`;
    const discountMessage = isDiscountEligible 
      ? ' (10% off with your verified status!)' 
      : '';
    
    return baseMessage + discountMessage;
  }

  // Get feature gate component props
  static getFeatureGateProps(feature: string) {
    const user = useAuthStore.getState().user;
    const isPremium = user?.accountType === 'premium' || user?.accountType === 'discounted';
    
    return {
      isLocked: !isPremium,
      upgradeMessage: this.getUpgradeMessage(feature),
      showDiscountBadge: user?.discountVerified && !isPremium,
    };
  }

  // Check resource limits and return status
  static async getResourceStatus(
    resourceType: 'playlist' | 'mixPreset' | 'dailyDrop',
    currentCount: number
  ): Promise<{
    canCreate: boolean;
    remaining: number;
    isUnlimited: boolean;
    upgradeMessage?: string;
  }> {
    const limits = this.getCurrentLimits();
    let maxCount: number;
    
    switch (resourceType) {
      case 'playlist':
        maxCount = limits.maxPlaylists;
        break;
      case 'mixPreset':
        maxCount = limits.maxMixPresets;
        break;
      case 'dailyDrop':
        maxCount = limits.maxDailyDrops;
        break;
      default:
        maxCount = 0;
    }

    const isUnlimited = maxCount === Infinity;
    const remaining = isUnlimited ? Infinity : Math.max(0, maxCount - currentCount);
    const canCreate = remaining > 0;

    return {
      canCreate,
      remaining,
      isUnlimited,
      upgradeMessage: !canCreate ? this.getUpgradeMessage(resourceType) : undefined,
    };
  }
}

// Hook for easier usage in components
export const useFeatureGate = () => {
  const user = useAuthStore((state) => state.user);
  
  return {
    isPremium: user?.accountType === 'premium' || user?.accountType === 'discounted',
    accountType: user?.accountType || 'free',
    limits: FeatureGateService.getCurrentLimits(),
    canPerformAction: FeatureGateService.canPerformAction,
    isShuffleModeAvailable: FeatureGateService.isShuffleModeAvailable,
    getUpgradeMessage: FeatureGateService.getUpgradeMessage,
    getFeatureGateProps: FeatureGateService.getFeatureGateProps,
    getResourceStatus: FeatureGateService.getResourceStatus,
  };
};
