// Account Types and Freemium System
export type AccountType = 'free' | 'premium' | 'discounted';

export interface User {
  uid: string;
  handle: string;
  email: string;
  phoneNumber?: string;
  displayName?: string;
  profileImageUrl?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  bio?: string;
  tagline?: string;
  profileColor: string;
  profileSong?: {
    trackId: string;
    source: 'soundcloud' | 'audius';
    title: string;
    artist: string;
    artworkUrl?: string;
  };
  visibility: 'public' | 'followers';
  accountType: AccountType;
  discountVerified: boolean;
  stripeCustomerId?: string;
  subscriptionStatus?: 'active' | 'canceled' | 'past_due';
  createdAt: Date;
  updatedAt: Date;
}

export interface Track {
  id: string;
  source: 'soundcloud' | 'audius';
  title: string;
  artist: string;
  artworkUrl?: string;
  duration: number;
  streamUrl: string;
  tags?: string[];
  genre?: string;
  bpm?: number;
  isStreamable?: boolean;
}

export interface Playlist {
  id: string;
  ownerId: string;
  title: string;
  tracks: {
    trackId: string;
    source: 'soundcloud' | 'audius';
  }[];
  likesCount: number;
  shuffleMode: 'real' | 'song' | 'vibe';
  vibeLabel?: string;
  visibility: 'public' | 'private' | 'followers';
  createdAt: Date;
  updatedAt: Date;
}

export interface Mix {
  id: string;
  hostId: string;
  inviteCode: string;
  allowOutsidePresets: boolean;
  lockQueue: boolean;
  queue: {
    trackId: string;
    source: 'soundcloud' | 'audius';
    addedBy: string;
    addedAt: Date;
  }[];
  nowPlaying?: {
    trackId: string;
    source: 'soundcloud' | 'audius';
    startedAt: Date;
    position: number;
  };
  participants: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface MixPreset {
  id: string;
  ownerId: string;
  triggerTrackId: string;
  nextTrackId: string;
  isPublic: boolean;
  isEnabled: boolean;
  createdAt: Date;
}

export interface Like {
  id: string;
  userId: string;
  entityType: 'song' | 'playlist' | 'artist';
  entityId: string;
  createdAt: Date;
}

export interface Comment {
  id: string;
  trackId: string;
  userId: string;
  text: string;
  timestampInTrack?: number;
  mentions?: string[];
  createdAt: Date;
}

export interface Drop {
  id: string;
  threadId: string;
  fromUserId: string;
  trackId: string;
  emoji?: string;
  createdAt: Date;
}

export interface DropThread {
  id: string;
  userIdA: string;
  userIdB: string;
  lastActivityAt: Date;
  dropCount: number;
}

// Freemium Feature Limits
export interface FreemiumLimits {
  maxPlaylists: number;
  maxMixPresets: number;
  maxDailyDrops: number;
  shuffleModes: ('real' | 'song' | 'vibe')[];
  canCreatePrivateMix: boolean;
  canLockQueue: boolean;
  canUseOutsidePresets: boolean;
  hasAds: boolean;
}

export const FREEMIUM_LIMITS: Record<AccountType, FreemiumLimits> = {
  free: {
    maxPlaylists: 3,
    maxMixPresets: 2,
    maxDailyDrops: 10,
    shuffleModes: ['real'],
    canCreatePrivateMix: false,
    canLockQueue: false,
    canUseOutsidePresets: false,
    hasAds: true,
  },
  premium: {
    maxPlaylists: Infinity,
    maxMixPresets: Infinity,
    maxDailyDrops: Infinity,
    shuffleModes: ['real', 'song', 'vibe'],
    canCreatePrivateMix: true,
    canLockQueue: true,
    canUseOutsidePresets: true,
    hasAds: false,
  },
  discounted: {
    maxPlaylists: Infinity,
    maxMixPresets: Infinity,
    maxDailyDrops: Infinity,
    shuffleModes: ['real', 'song', 'vibe'],
    canCreatePrivateMix: true,
    canLockQueue: true,
    canUseOutsidePresets: true,
    hasAds: false,
  },
};

// Pricing
export const PRICING = {
  premium: {
    basePrice: 11.49, // $11.49/month
    currency: 'USD',
  },
  discount: {
    percentage: 10, // 10% off for veterans/healthcare
  },
};
