export type ChatLanguage = 'en' | 'hi' | 'bn';

export interface GameHub {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  genre: string;
  platform: string;
  description: string;
  bannerUrl: string;
  officialDownloadUrl: string;
  officialDownloadLabel: string;
  publisherNote: string;
  featured: boolean;
  tips: string[];
  reviewScore: string;
  reviewSummary: string;
  isSample?: boolean;
}

export type ArticleCategory =
  | 'Free Fire News'
  | 'Gangstar Mirage City News'
  | 'Gaming Updates'
  | 'New Game Releases'
  | 'Gaming Technology'
  | 'Game Reviews'
  | 'Tips and Tricks'
  | 'Esports'
  | 'Gaming Guides'
  | 'Announcements';

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: ArticleCategory;
  gameSlug: string;
  tags: string[];
  featuredImage: string;
  authorName: string;
  authorRole: string;
  publishedAt: string;
  readingTimeMinutes: number;
  published: boolean;
  isSample?: boolean;
}

export type TournamentFormat = 'Solo' | 'Duo' | 'Squad';
export type TournamentStatus = 'upcoming' | 'live' | 'completed' | 'cancelled';

export interface TournamentStanding {
  rank: number;
  teamOrPlayer: string;
  matches: number;
  eliminations: number;
  points: number;
}

export interface Tournament {
  id: string;
  gameSlug: string;
  title: string;
  description: string;
  bannerUrl: string;
  format: TournamentFormat;
  entryFeeInr: number;
  prizePool: string;
  maxParticipants: number;
  registeredCount: number;
  startDate: string;
  status: TournamentStatus;
  rules: string[];
  schedule: Array<{ round: string; time: string; mapOrMode: string }>;
  leaderboard: TournamentStanding[];
  announcement: string;
  isSample?: boolean;
}

export interface TournamentRegistration {
  id: string;
  tournamentId: string;
  tournamentTitle: string;
  gameSlug: string;
  userId: string;
  playerName: string;
  gamerId: string;
  teamName: string;
  format: TournamentFormat;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorGamerId?: string;
  authorAvatar?: string;
  authorPremium?: boolean;
  gameSlug: string;
  content: string;
  imageUrl?: string;
  likesCount: number;
  commentsCount: number;
  status: 'active' | 'hidden';
  createdAt: string;
  isSample?: boolean;
}

export interface PostComment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface StoreProduct {
  id: string;
  name: string;
  category:
    | 'Gaming Accessories'
    | 'Gaming Headphones'
    | 'Gaming Mouse'
    | 'Gaming Keyboard'
    | 'Merchandise'
    | 'Gaming Clothing';
  description: string;
  priceInr: number;
  compareAtInr?: number;
  stock: number;
  imageUrl: string;
  sku: string;
  active: boolean;
  isSample?: boolean;
}

export interface CartItem {
  product: StoreProduct;
  quantity: number;
}

export interface StoreOrder {
  id: string;
  userId: string;
  customerName: string;
  itemsCount: number;
  totalInr: number;
  status: 'demo_pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  paymentMode: 'demo' | 'razorpay';
  createdAt: string;
}

export interface DonationRecord {
  id: string;
  supporterName: string;
  amountInr: number;
  message: string;
  isAnonymous: boolean;
  verified: boolean;
  createdAt: string;
}

export interface AdSenseConfig {
  publisherId: string;
  approvedAndEnabled: boolean;
  verificationMetaAdded: boolean;
  adsTxtConfigured: boolean;
  slots: {
    homepageBanner: { enabled: boolean; slotId: string };
    articleInContent: { enabled: boolean; slotId: string };
    guideTop: { enabled: boolean; slotId: string };
    desktopSidebar: { enabled: boolean; slotId: string };
  };
}

export interface SocialLinksConfig {
  discord: string;
  youtube: string;
  facebook: string;
  instagram: string;
  kick: string;
  contactEmail: string;
  locationLabel: string;
}

export type LivePlatform = 'youtube' | 'facebook' | 'kick' | 'instagram';
export type LiveStreamStatus = 'live' | 'upcoming' | 'offline' | 'ended';

export interface LiveStreamItem {
  id: string;
  platform: LivePlatform;
  title: string;
  description: string;
  streamUrl: string;
  embedUrl?: string;
  thumbnailUrl: string;
  status: LiveStreamStatus;
  scheduledAt?: string;
  announcement?: string;
  featured: boolean;
  gameLabel?: string;
  updatedAt?: string;
  isAutoDetected?: boolean;
}

export interface LiveAutoStatus {
  checkedAt: string | null;
  youtube: {
    configured: boolean;
    isLive: boolean;
    videoId?: string;
    title?: string;
    thumbnailUrl?: string;
    watchUrl?: string;
    message: string;
  };
  facebook: {
    supportedAuto: boolean;
    message: string;
  };
  kick: {
    channelSlug: string;
    embedUrl: string;
    watchUrl: string;
    message: string;
  };
  instagram: {
    profileUrl: string;
    embedSupported: false;
    message: string;
  };
}

export interface PremiumPlan {
  id: string;
  name: string;
  priceInr: number;
  interval: 'Free' | 'Monthly' | 'Quarterly' | 'Yearly';
  badgeLabel: string;
  benefits: string[];
  highlighted?: boolean;
}

export interface UserProfile {
  uid: string;
  username: string;
  gamerId: string;
  bio: string;
  photoURL: string;
  favoriteGames: string[];
  isPremium: boolean;
  profileTheme: 'obsidian' | 'electric' | 'violet' | 'emerald';
  email?: string;
}

export interface LegalPageContent {
  slug: string;
  title: string;
  lastUpdated: string;
  summary: string;
  sections: Array<{ heading: string; body: string }>;
}

export interface IntegrationStatus {
  youtubeConfigured: boolean;
  youtubeChannelId: string;
  razorpayConfigured: boolean;
  razorpayKeyId: string | null;
  adsenseConfigured: boolean;
  httpsActive: boolean;
}

export interface YouTubeVideoItem {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  publishedAt: string;
  durationSeconds: number;
  isShort: boolean;
  category: string;
  watchUrl: string;
}

export interface YouTubeSyncState {
  configured: boolean;
  lastSyncedAt: string | null;
  channelId: string;
  videos: YouTubeVideoItem[];
  shorts: YouTubeVideoItem[];
  logs: Array<{
    timestamp: string;
    status: 'success' | 'error' | 'not_configured';
    channelId: string;
    videosFetched: number;
    shortsFetched: number;
    message: string;
  }>;
  error?: string;
}
