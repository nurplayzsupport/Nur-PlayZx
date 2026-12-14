import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  deleteDoc,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  isFirestoreOfflineError,
  OperationType,
  testFirestoreConnection,
} from '../lib/firebase';
import {
  DEFAULT_ADSENSE_CONFIG,
  DEFAULT_SOCIAL_LINKS,
  INITIAL_ARTICLES,
  INITIAL_COMMUNITY_POSTS,
  INITIAL_GAMES,
  INITIAL_LEGAL_PAGES,
  INITIAL_LIVE_STREAMS,
  INITIAL_PREMIUM_PLANS,
  INITIAL_STORE_PRODUCTS,
  INITIAL_TOURNAMENTS,
} from '../data/seedData';
import type {
  AdSenseConfig,
  Article,
  CartItem,
  CommunityPost,
  DonationRecord,
  GameHub,
  IntegrationStatus,
  LegalPageContent,
  LiveAutoStatus,
  LiveStreamItem,
  LiveStreamStatus,
  PremiumPlan,
  SocialLinksConfig,
  StoreOrder,
  StoreProduct,
  Tournament,
  TournamentRegistration,
  UserProfile,
  YouTubeSyncState,
} from '../types/nurplayz';
import { estimateReadingTimeMinutes, toSafeSlug, validateLiveStreamInput } from '../utils/nurPlayzLogic';

interface AppContextValue {
  // Navigation (clean SPA routing without full-page reloads)
  route: string;
  navigate: (path: string) => void;

  // Auth & Profile
  authReady: boolean;
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (patch: Partial<Pick<UserProfile, 'username' | 'gamerId' | 'bio' | 'favoriteGames' | 'profileTheme'>>) => Promise<void>;

  // Core data collections (Firestore + clearly labeled starter samples)
  games: GameHub[];
  articles: Article[];
  tournaments: Tournament[];
  registrations: TournamentRegistration[];
  posts: CommunityPost[];
  products: StoreProduct[];
  orders: StoreOrder[];
  donations: DonationRecord[];
  premiumPlans: PremiumPlan[];
  legalPages: LegalPageContent[];
  adsenseConfig: AdSenseConfig;
  socialLinks: SocialLinksConfig;
  integrations: IntegrationStatus;
  youtubeState: YouTubeSyncState;
  liveStreams: LiveStreamItem[];
  liveAutoStatus: LiveAutoStatus;
  liveLoading: boolean;

  // Cart & UI state
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: StoreProduct) => void;
  updateCartQty: (productId: string, delta: number) => void;
  clearCart: () => void;
  toast: { type: 'success' | 'error' | 'info'; text: string } | null;
  showToast: (text: string, type?: 'success' | 'error' | 'info') => void;

  // Mutations wired to Firestore + local state sync
  addGameHub: (game: Omit<GameHub, 'id'>) => Promise<void>;
  saveArticle: (article: Omit<Article, 'id' | 'readingTimeMinutes' | 'publishedAt'> & { id?: string }) => Promise<void>;
  deleteArticle: (articleId: string) => Promise<void>;
  addTournament: (tournament: Omit<Tournament, 'id' | 'registeredCount' | 'leaderboard'>) => Promise<void>;
  registerForTournament: (input: {
    tournament: Tournament;
    playerName: string;
    gamerId: string;
    teamName: string;
  }) => Promise<void>;
  updateRegistrationStatus: (regId: string, status: 'approved' | 'rejected') => Promise<void>;
  createCommunityPost: (input: { gameSlug: string; content: string; imageUrl?: string }) => Promise<void>;
  toggleLikePost: (postId: string) => Promise<void>;
  reportContent: (input: { targetType: 'post' | 'comment' | 'user'; targetId: string; reason: string; details?: string }) => Promise<void>;
  addStoreProduct: (product: Omit<StoreProduct, 'id'>) => Promise<void>;
  placeDemoOrder: (customerName: string) => Promise<StoreOrder>;
  saveSocialLinks: (links: SocialLinksConfig) => Promise<void>;
  saveAdSenseConfig: (config: AdSenseConfig) => Promise<void>;
  updateLegalPage: (slug: string, updated: LegalPageContent) => Promise<void>;
  submitContactMessage: (input: { name: string; email: string; subject: string; message: string }) => Promise<void>;
  triggerYouTubeSync: (channelId?: string) => Promise<YouTubeSyncState>;
  saveLiveStream: (input: Omit<LiveStreamItem, 'id'> & { id?: string }) => Promise<void>;
  updateLiveStreamStatus: (streamId: string, status: LiveStreamStatus) => Promise<void>;
  featureLiveStream: (streamId: string) => Promise<void>;
  deleteLiveStream: (streamId: string) => Promise<void>;
  refreshLiveAutoStatus: (force?: boolean) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const CART_STORAGE_KEY = 'nurplayz_cart_v1';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<string>(() => window.location.pathname || '/');
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [games, setGames] = useState<GameHub[]>(INITIAL_GAMES);
  const [articles, setArticles] = useState<Article[]>(INITIAL_ARTICLES);
  const [tournaments, setTournaments] = useState<Tournament[]>(INITIAL_TOURNAMENTS);
  const [registrations, setRegistrations] = useState<TournamentRegistration[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>(INITIAL_COMMUNITY_POSTS);
  const [products, setProducts] = useState<StoreProduct[]>(INITIAL_STORE_PRODUCTS);
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [premiumPlans] = useState<PremiumPlan[]>(INITIAL_PREMIUM_PLANS);
  const [legalPages, setLegalPages] = useState<LegalPageContent[]>(INITIAL_LEGAL_PAGES);
  const [adsenseConfig, setAdsenseConfig] = useState<AdSenseConfig>(DEFAULT_ADSENSE_CONFIG);
  const [socialLinks, setSocialLinks] = useState<SocialLinksConfig>(DEFAULT_SOCIAL_LINKS);

  const [integrations, setIntegrations] = useState<IntegrationStatus>({
    youtubeConfigured: false,
    youtubeChannelId: '',
    razorpayConfigured: false,
    razorpayKeyId: null,
    adsenseConfigured: false,
    httpsActive: window.location.protocol === 'https:',
  });

  const [youtubeState, setYoutubeState] = useState<YouTubeSyncState>({
    configured: false,
    lastSyncedAt: null,
    channelId: '',
    videos: [],
    shorts: [],
    logs: [],
  });
  const [liveStreams, setLiveStreams] = useState<LiveStreamItem[]>(INITIAL_LIVE_STREAMS);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveAutoStatus, setLiveAutoStatus] = useState<LiveAutoStatus>({
    checkedAt: null,
    youtube: {
      configured: false,
      isLive: false,
      message:
        'Connect YouTube Data API in server secrets for automatic live detection, or use the Admin Live toggle.',
    },
    facebook: {
      supportedAuto: false,
      message: 'Use the Admin Live toggle with an official Facebook Live video URL.',
    },
    kick: {
      channelSlug: 'nurplayzx',
      embedUrl: 'https://player.kick.com/nurplayzx?autoplay=false&muted=true',
      watchUrl: 'https://kick.com/nurplayzx',
      message: 'Official Kick embed supported for kick.com/nurplayzx.',
    },
    instagram: {
      profileUrl: 'https://www.instagram.com/nurplayzx',
      embedSupported: false,
      message: 'Instagram Live opens directly on the official Instagram profile.',
    },
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const showToast = useCallback((text: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 4200);
  }, []);

  const navigate = useCallback((path: string) => {
    const clean = path.startsWith('/') ? path : `/${path}`;
    if (window.location.pathname !== clean) {
      window.history.pushState({}, '', clean);
    }
    setRoute(clean);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(window.location.pathname || '/');
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  // Dynamic SEO page title & meta description updates per route
  useEffect(() => {
    const titleMap: Record<string, { title: string; desc: string }> = {
      '/': {
        title: 'Nur PlayZ — Your Gaming Universe. Your Community.',
        desc: 'Independent gaming community hub for Free Fire India, Free Fire MAX, Gangstar Mirage City, live gaming streams, esports tournaments, original guides, videos, and store.',
      },
      '/live': {
        title: 'Live Streaming Hub | Nur PlayZ',
        desc: 'Watch official Nur PlayZ livestreams on YouTube Live, Facebook Live, Kick Live, and Instagram Live with upcoming schedules and announcements.',
      },
      '/social': {
        title: 'Social Media Hub | Nur PlayZ',
        desc: 'Connect with Nur PlayZ on YouTube, Facebook, Instagram, Kick, and Discord. Subscribe, follow, and join our gaming community.',
      },
      '/games': {
        title: 'Game Hubs | Nur PlayZ',
        desc: 'Explore dedicated game hubs for Free Fire India, Free Fire MAX, Gangstar Mirage City, and more community titles.',
      },
      '/news': {
        title: 'Gaming News & Original Guides | Nur PlayZ',
        desc: 'Read original mobile gaming guides, reviews, esports analysis, and sensitivity tutorials on Nur PlayZ.',
      },
      '/tournaments': {
        title: 'Esports Tournaments & Scrims | Nur PlayZ',
        desc: 'Browse Solo, Duo, and Squad community tournaments for Free Fire India, Free Fire MAX, and Gangstar Mirage City.',
      },
      '/videos': {
        title: 'Videos | Nur PlayZ YouTube Hub',
        desc: 'Watch official Nur PlayZ gameplay videos synced via the YouTube Data API.',
      },
      '/shorts': {
        title: 'Reels & Shorts | Nur PlayZ',
        desc: 'Watch quick vertical gaming Shorts and highlights from Nur PlayZ.',
      },
      '/online-games': {
        title: 'Online Browser Mini-Games | Nur PlayZ',
        desc: 'Play instant reflex, aim-trainer, and arcade browser mini-games right inside Nur PlayZ.',
      },
      '/community': {
        title: 'Community Feed | Nur PlayZ',
        desc: 'Join Indian and international gamers sharing clips, loadouts, and discussions on Nur PlayZ.',
      },
      '/store': {
        title: 'Gaming Store (INR) | Nur PlayZ',
        desc: 'Browse gaming headsets, keyboards, mice, accessories, and Nur PlayZ community merchandise.',
      },
      '/premium': {
        title: 'Premium Membership | Nur PlayZ',
        desc: 'Explore Nur PlayZ Free and Pro supporter membership plans, badges, and profile themes.',
      },
      '/donate': {
        title: 'Support & Donate | Nur PlayZ',
        desc: 'Support independent gaming content and community tournaments at Nur PlayZ.',
      },
      '/about': {
        title: 'About Us | Nur PlayZ',
        desc: 'Learn about Nur PlayZ, an independent gaming community built for Indian and global players.',
      },
      '/contact': {
        title: 'Contact Us | Nur PlayZ',
        desc: 'Get in touch with the Nur PlayZ team for support, partnerships, moderation, or feedback.',
      },
      '/admin': {
        title: 'Admin Dashboard | Nur PlayZ',
        desc: 'Role-protected Nur PlayZ administration console.',
      },
    };
    let matched = titleMap[route];
    if (!matched && route.startsWith('/games/')) {
      const slug = route.slice('/games/'.length);
      const found = games.find((g) => g.slug === slug);
      if (found) {
        matched = {
          title: `${found.name} Hub — Guides & Tournaments | Nur PlayZ`,
          desc: found.description.slice(0, 155),
        };
      }
    } else if (!matched && route.startsWith('/news/')) {
      const slug = route.slice('/news/'.length);
      const found = articles.find((a) => a.slug === slug);
      if (found) {
        matched = {
          title: `${found.title} | Nur PlayZ`,
          desc: found.excerpt.slice(0, 155),
        };
      }
    } else if (!matched && route.startsWith('/legal/')) {
      const slug = route.slice('/legal/'.length);
      const found = legalPages.find((p) => p.slug === slug);
      if (found) {
        matched = {
          title: `${found.title} | Nur PlayZ`,
          desc: found.summary.slice(0, 155),
        };
      }
    }

    const finalMeta = matched || {
      title: 'Nur PlayZ — Your Gaming Universe. Your Community.',
      desc: 'Independent gaming community hub for Indian and international gamers.',
    };
    document.title = finalMeta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', finalMeta.desc);
  }, [route, games, articles, legalPages]);

  // Startup probe + backend status & public Firestore hydration
  useEffect(() => {
    testFirestoreConnection();

    fetch('/api/integrations/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setIntegrations(data);
      })
      .catch(() => {});

    fetch('/api/youtube/videos')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setYoutubeState(data);
      })
      .catch(() => {});

    fetch('/api/live/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: LiveAutoStatus | null) => {
        if (data) setLiveAutoStatus(data);
      })
      .catch(() => {});

    // Load live Firestore public records and merge cleanly over starter samples
    async function loadPublicCollections() {
      try {
        const [
          gamesSnap,
          articlesSnap,
          tournsSnap,
          postsSnap,
          productsSnap,
          donationsSnap,
          liveStreamsSnap,
        ] = await Promise.all([
          getDocs(query(collection(db, 'games'), limit(30))),
          getDocs(query(collection(db, 'articles'), where('published', '==', true), limit(40))),
          getDocs(query(collection(db, 'tournaments'), limit(30))),
          getDocs(query(collection(db, 'communityPosts'), where('status', '==', 'active'), limit(40))),
          getDocs(query(collection(db, 'storeProducts'), where('active', '==', true), limit(40))),
          getDocs(query(collection(db, 'donations'), where('verified', '==', true), limit(30))),
          getDocs(query(collection(db, 'liveStreams'), limit(30))),
        ]);

        if (!gamesSnap.empty) {
          const liveGames = gamesSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<GameHub, 'id'>),
            platform: (d.data().platform as string) || 'Android & iOS',
            officialDownloadLabel: (d.data().officialDownloadLabel as string) || 'Official Store',
            tips: Array.isArray(d.data().tips) ? d.data().tips : [],
            reviewScore: (d.data().reviewScore as string) || 'Community Hub',
            reviewSummary: (d.data().reviewSummary as string) || d.data().description || '',
          }));
          setGames((prev) => {
            const liveSlugs = new Set(liveGames.map((g) => g.slug));
            return [...liveGames, ...prev.filter((g) => !liveSlugs.has(g.slug))];
          });
        }

        if (!articlesSnap.empty) {
          const liveArticles = articlesSnap.docs.map((d) => {
            const raw = d.data();
            return {
              id: d.id,
              slug: raw.slug,
              title: raw.title,
              excerpt: raw.excerpt || '',
              content: raw.content,
              category: raw.category,
              gameSlug: raw.gameSlug || '',
              tags: Array.isArray(raw.tags) ? raw.tags : [],
              featuredImage: raw.featuredImage || '',
              authorName: raw.authorName,
              authorRole: 'Nur PlayZ Editor',
              publishedAt: raw.createdAt?.toDate?.()?.toISOString?.().slice(0, 10) || '2026-12-14',
              readingTimeMinutes: raw.readingTimeMinutes || estimateReadingTimeMinutes(raw.content || ''),
              published: Boolean(raw.published),
              isSample: Boolean(raw.isSample),
            } as Article;
          });
          setArticles((prev) => {
            const liveSlugs = new Set(liveArticles.map((a) => a.slug));
            return [...liveArticles, ...prev.filter((a) => !liveSlugs.has(a.slug))];
          });
        }

        if (!tournsSnap.empty) {
          const liveTourns = tournsSnap.docs.map((d) => {
            const raw = d.data();
            return {
              id: d.id,
              gameSlug: raw.gameSlug,
              title: raw.title,
              description: raw.description || '',
              bannerUrl: raw.bannerUrl || '',
              format: raw.format,
              entryFeeInr: Number(raw.entryFeeInr || 0),
              prizePool: raw.prizePool || 'Community Trophy',
              maxParticipants: Number(raw.maxParticipants || 48),
              registeredCount: Number(raw.registeredCount || 0),
              startDate: raw.startDate,
              status: raw.status,
              rules: typeof raw.rules === 'string' ? raw.rules.split('\n').filter(Boolean) : [],
              schedule: [],
              leaderboard: [],
              announcement: raw.announcement || '',
              isSample: Boolean(raw.isSample),
            } as Tournament;
          });
          setTournaments((prev) => {
            const ids = new Set(liveTourns.map((t) => t.id));
            return [...liveTourns, ...prev.filter((t) => !ids.has(t.id))];
          });
        }

        if (!postsSnap.empty) {
          const livePosts = postsSnap.docs.map((d) => {
            const raw = d.data();
            return {
              id: d.id,
              authorId: raw.authorId,
              authorName: raw.authorName,
              authorAvatar: raw.authorAvatar || '',
              gameSlug: raw.gameSlug,
              content: raw.content,
              imageUrl: raw.imageUrl || '',
              likesCount: Number(raw.likesCount || 0),
              commentsCount: Number(raw.commentsCount || 0),
              status: raw.status,
              createdAt: raw.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
            } as CommunityPost;
          });
          setPosts((prev) => [...livePosts, ...prev.filter((p) => p.isSample)]);
        }

        if (!productsSnap.empty) {
          const liveProducts = productsSnap.docs.map((d) => {
            const raw = d.data();
            return {
              id: d.id,
              name: raw.name,
              category: raw.category,
              description: raw.description || '',
              priceInr: Number(raw.priceInr || 0),
              stock: Number(raw.stock || 0),
              imageUrl: raw.imageUrl || '',
              sku: `NPZ-${d.id.slice(0, 5).toUpperCase()}`,
              active: Boolean(raw.active),
            } as StoreProduct;
          });
          setProducts((prev) => [...liveProducts, ...prev.filter((p) => p.isSample)]);
        }

        if (!donationsSnap.empty) {
          setDonations(
            donationsSnap.docs.map((d) => {
              const raw = d.data();
              return {
                id: d.id,
                supporterName: raw.isAnonymous ? 'Anonymous Supporter' : raw.supporterName,
                amountInr: Number(raw.amountInr || 0),
                message: raw.message || '',
                isAnonymous: Boolean(raw.isAnonymous),
                verified: Boolean(raw.verified),
                createdAt: raw.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
              };
            })
          );
        }

        if (!liveStreamsSnap.empty) {
          const firestoreStreams = liveStreamsSnap.docs.map((d) => {
            const raw = d.data();
            return {
              id: d.id,
              platform: raw.platform,
              title: raw.title,
              description: raw.description || '',
              streamUrl: raw.streamUrl,
              embedUrl: raw.embedUrl || '',
              thumbnailUrl: raw.thumbnailUrl || '',
              status: raw.status,
              scheduledAt: raw.scheduledAt || '',
              announcement: raw.announcement || '',
              featured: Boolean(raw.featured),
              gameLabel: raw.gameLabel || '',
              updatedAt: raw.updatedAt?.toDate?.()?.toISOString?.() || '',
            } as LiveStreamItem;
          });
          setLiveStreams((prev) => {
            const liveIds = new Set(firestoreStreams.map((s) => s.id));
            return [...firestoreStreams, ...prev.filter((s) => !liveIds.has(s.id))];
          });
        }

        // Load public siteConfig docs if admin has customized them
        const [socialDoc, adsDoc] = await Promise.all([
          getDoc(doc(db, 'siteConfig', 'social')),
          getDoc(doc(db, 'siteConfig', 'adsense')),
        ]);
        if (socialDoc.exists()) {
          const rawSocial = socialDoc.data() as Partial<SocialLinksConfig>;
          setSocialLinks((prev) => ({
            youtube: rawSocial.youtube?.trim() || prev.youtube,
            facebook: rawSocial.facebook?.trim() || prev.facebook,
            instagram: rawSocial.instagram?.trim() || prev.instagram,
            kick: rawSocial.kick?.trim() || prev.kick,
            discord: rawSocial.discord?.trim() || prev.discord,
            contactEmail: rawSocial.contactEmail?.trim() || prev.contactEmail,
            locationLabel: rawSocial.locationLabel?.trim() || prev.locationLabel,
          }));
        }
        if (adsDoc.exists()) {
          setAdsenseConfig((prev) => ({ ...prev, ...(adsDoc.data() as Partial<AdSenseConfig>) }));
        }
      } catch {
        // Public collections remain backed by clearly labeled starter samples if empty/offline
      }
    }

    loadPublicCollections();
  }, []);

  // Auth listener & offline-resilient profile hydration
  useEffect(() => {
    let activeCleanup: (() => void) | null = null;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (activeCleanup) {
        activeCleanup();
        activeCleanup = null;
      }

      setUser(firebaseUser);
      if (!firebaseUser) {
        setProfile(null);
        setIsAdmin(false);
        setRegistrations([]);
        setOrders([]);
        setAuthReady(true);
        return;
      }

      const fallbackProfile: UserProfile = {
        uid: firebaseUser.uid,
        username: (firebaseUser.displayName || 'NurPlayer').slice(0, 40),
        gamerId: '',
        bio: '',
        photoURL: firebaseUser.photoURL || '',
        favoriteGames: ['free-fire-india'],
        isPremium: false,
        profileTheme: 'obsidian',
        email: firebaseUser.email || undefined,
      };

      const isBootstrappedAdmin =
        Boolean(firebaseUser.emailVerified) &&
        firebaseUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

      // Provide immediate fallback profile & admin status so UI never blocks on transient network blips
      setProfile((prev) => prev || fallbackProfile);
      setIsAdmin(isBootstrappedAdmin);

      const hydrateSignedInData = async () => {
        let adminFlag = isBootstrappedAdmin;
        if (!adminFlag) {
          try {
            const adminDoc = await getDoc(doc(db, 'admins', firebaseUser.uid));
            adminFlag = adminDoc.exists();
          } catch {
            adminFlag = false;
          }
        }
        setIsAdmin(adminFlag);

        // Load or bootstrap public profile + isolated private info
        try {
          const userRef = doc(db, 'users', firebaseUser.uid);
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            const data = snap.data();
            setProfile({
              uid: firebaseUser.uid,
              username: data.username || firebaseUser.displayName || 'Gamer',
              gamerId: data.gamerId || '',
              bio: data.bio || '',
              photoURL: data.photoURL || firebaseUser.photoURL || '',
              favoriteGames: Array.isArray(data.favoriteGames) ? data.favoriteGames : ['free-fire-india'],
              isPremium: Boolean(data.isPremium),
              profileTheme: data.profileTheme || 'obsidian',
              email: firebaseUser.email || undefined,
            });
          } else {
            if (firebaseUser.emailVerified) {
              await setDoc(userRef, {
                uid: fallbackProfile.uid,
                username: fallbackProfile.username,
                gamerId: fallbackProfile.gamerId,
                bio: fallbackProfile.bio,
                photoURL: fallbackProfile.photoURL,
                favoriteGames: fallbackProfile.favoriteGames,
                isPremium: false,
                profileTheme: 'obsidian',
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
              await setDoc(doc(db, 'users', firebaseUser.uid, 'private', 'info'), {
                email: firebaseUser.email || '',
                updatedAt: serverTimestamp(),
              });
            }
            setProfile(fallbackProfile);
          }

          // Load user's own (or all for admin) registrations and orders
          const regQ = adminFlag
            ? query(collection(db, 'tournamentRegistrations'), limit(50))
            : query(
                collection(db, 'tournamentRegistrations'),
                where('userId', '==', firebaseUser.uid),
                limit(30)
              );
          const orderQ = adminFlag
            ? query(collection(db, 'orders'), limit(50))
            : query(collection(db, 'orders'), where('userId', '==', firebaseUser.uid), limit(30));

          const [regSnap, orderSnap] = await Promise.all([getDocs(regQ), getDocs(orderQ)]);
          setRegistrations(
            regSnap.docs.map((d) => {
              const raw = d.data();
              return {
                id: d.id,
                tournamentId: raw.tournamentId,
                tournamentTitle: raw.tournamentId,
                gameSlug: raw.gameSlug,
                userId: raw.userId,
                playerName: raw.playerName,
                gamerId: raw.gamerId,
                teamName: raw.teamName || '',
                format: raw.format,
                status: raw.status,
                createdAt: raw.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
              };
            })
          );
          setOrders(
            orderSnap.docs.map((d) => {
              const raw = d.data();
              return {
                id: d.id,
                userId: raw.userId,
                customerName: raw.customerName,
                itemsCount: Number(raw.itemsCount || 1),
                totalInr: Number(raw.totalInr || 0),
                status: raw.status,
                paymentMode: raw.paymentMode,
                createdAt: raw.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
              };
            })
          );
        } catch (err) {
          if (isFirestoreOfflineError(err)) {
            // Keep immediate auth fallback profile and retry once network reconnects
            const onReconnect = () => {
              window.removeEventListener('online', onReconnect);
              hydrateSignedInData().catch(() => {});
            };
            window.addEventListener('online', onReconnect);
            activeCleanup = () => window.removeEventListener('online', onReconnect);
          } else {
            console.warn('Profile sync paused:', err instanceof Error ? err.message : String(err));
          }
        } finally {
          setAuthReady(true);
        }
      };

      await hydrateSignedInData();
    });
    return () => {
      if (activeCleanup) activeCleanup();
      unsubscribe();
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in to Nur PlayZ with Google.', 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign-in cancelled or failed.';
      showToast(message, 'error');
    }
  }, [showToast]);

  const logout = useCallback(async () => {
    await signOut(auth);
    showToast('Signed out safely.', 'info');
  }, [showToast]);

  const updateProfile = useCallback(
    async (
      patch: Partial<Pick<UserProfile, 'username' | 'gamerId' | 'bio' | 'favoriteGames' | 'profileTheme'>>
    ) => {
      if (!user || !profile) return;
      const next = { ...profile, ...patch };
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          username: next.username.slice(0, 40),
          gamerId: next.gamerId.slice(0, 40),
          bio: next.bio.slice(0, 300),
          favoriteGames: next.favoriteGames.slice(0, 10),
          profileTheme: next.profileTheme,
          updatedAt: serverTimestamp(),
        });
        setProfile(next);
        showToast('Gamer profile updated.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user, profile, showToast]
  );

  // Cart helpers
  const addToCart = useCallback(
    (product: StoreProduct) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.product.id === product.id);
        if (existing) {
          return prev.map((i) =>
            i.product.id === product.id
              ? { ...i, quantity: Math.min(product.stock, i.quantity + 1) }
              : i
          );
        }
        return [...prev, { product, quantity: 1 }];
      });
      showToast(`Added "${product.name.replace(' (Sample)', '')}" to cart.`, 'success');
    },
    [showToast]
  );

  const updateCartQty = useCallback((productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: Math.min(item.product.stock, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  // Admin & User Firestore mutations
  const addGameHub = useCallback(
    async (game: Omit<GameHub, 'id'>) => {
      const slug = toSafeSlug(game.slug || game.name);
      const id = `game-${slug}`;
      const record: GameHub = { ...game, id, slug, isSample: false };
      if (isAdmin) {
        try {
          await setDoc(doc(db, 'games', id), {
            slug,
            name: record.name.slice(0, 80),
            tagline: record.tagline.slice(0, 160),
            genre: record.genre.slice(0, 60),
            description: record.description.slice(0, 2000),
            bannerUrl: record.bannerUrl.slice(0, 500),
            officialDownloadUrl: record.officialDownloadUrl.slice(0, 500),
            publisherNote: record.publisherNote.slice(0, 300),
            featured: Boolean(record.featured),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, `games/${id}`);
        }
      }
      setGames((prev) => [record, ...prev.filter((g) => g.slug !== slug)]);
      showToast(`Game Hub "${record.name}" saved.`, 'success');
    },
    [isAdmin, showToast]
  );

  const saveArticle = useCallback(
    async (input: Omit<Article, 'id' | 'readingTimeMinutes' | 'publishedAt'> & { id?: string }) => {
      const slug = toSafeSlug(input.slug || input.title);
      const id = input.id || `art-${slug.slice(0, 48)}-${Date.now().toString(36)}`;
      const readingTimeMinutes = estimateReadingTimeMinutes(input.content);
      const next: Article = {
        ...input,
        id,
        slug,
        readingTimeMinutes,
        publishedAt: new Date().toISOString().slice(0, 10),
        isSample: false,
      };
      if (isAdmin) {
        try {
          await setDoc(doc(db, 'articles', id), {
            slug,
            title: next.title.slice(0, 160),
            excerpt: next.excerpt.slice(0, 400),
            content: next.content.slice(0, 40000),
            category: next.category.slice(0, 60),
            gameSlug: next.gameSlug.slice(0, 64),
            tags: next.tags.slice(0, 10),
            featuredImage: next.featuredImage.slice(0, 500),
            authorName: next.authorName.slice(0, 80),
            readingTimeMinutes,
            published: next.published,
            isSample: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `articles/${id}`);
        }
      }
      setArticles((prev) => [next, ...prev.filter((a) => a.id !== id)]);
      showToast(`Article "${next.title}" published.`, 'success');
    },
    [isAdmin, showToast]
  );

  const deleteArticle = useCallback(
    async (articleId: string) => {
      if (isAdmin) {
        try {
          await deleteDoc(doc(db, 'articles', articleId));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, `articles/${articleId}`);
        }
      }
      setArticles((prev) => prev.filter((a) => a.id !== articleId));
      showToast('Article removed.', 'info');
    },
    [isAdmin, showToast]
  );

  const addTournament = useCallback(
    async (input: Omit<Tournament, 'id' | 'registeredCount' | 'leaderboard'>) => {
      const id = `tourn-${toSafeSlug(input.title).slice(0, 40)}-${Date.now().toString(36)}`;
      const next: Tournament = {
        ...input,
        id,
        registeredCount: 0,
        leaderboard: [],
        isSample: false,
      };
      if (isAdmin) {
        try {
          await setDoc(doc(db, 'tournaments', id), {
            gameSlug: next.gameSlug,
            title: next.title.slice(0, 120),
            description: next.description.slice(0, 2000),
            bannerUrl: next.bannerUrl.slice(0, 500),
            format: next.format,
            entryFeeInr: next.entryFeeInr,
            prizePool: next.prizePool.slice(0, 80),
            maxParticipants: next.maxParticipants,
            registeredCount: 0,
            startDate: next.startDate.slice(0, 64),
            status: next.status,
            rules: next.rules.join('\n').slice(0, 4000),
            announcement: next.announcement.slice(0, 500),
            isSample: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, `tournaments/${id}`);
        }
      }
      setTournaments((prev) => [next, ...prev]);
      showToast(`Tournament "${next.title}" created.`, 'success');
    },
    [isAdmin, showToast]
  );

  const registerForTournament = useCallback(
    async ({
      tournament,
      playerName,
      gamerId,
      teamName,
    }: {
      tournament: Tournament;
      playerName: string;
      gamerId: string;
      teamName: string;
    }) => {
      if (!user) {
        showToast('Please sign in with Google before registering for a tournament.', 'error');
        return;
      }
      const id = `reg-${tournament.id.slice(0, 20)}-${user.uid.slice(0, 12)}-${Date.now().toString(36)}`;
      const reg: TournamentRegistration = {
        id,
        tournamentId: tournament.id,
        tournamentTitle: tournament.title,
        gameSlug: tournament.gameSlug,
        userId: user.uid,
        playerName: playerName.trim(),
        gamerId: gamerId.trim(),
        teamName: teamName.trim(),
        format: tournament.format,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      try {
        await setDoc(doc(db, 'tournamentRegistrations', id), {
          tournamentId: reg.tournamentId,
          gameSlug: reg.gameSlug,
          userId: user.uid,
          playerName: reg.playerName.slice(0, 60),
          gamerId: reg.gamerId.slice(0, 40),
          teamName: reg.teamName.slice(0, 60),
          format: reg.format,
          status: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setRegistrations((prev) => [reg, ...prev]);
        setTournaments((prev) =>
          prev.map((t) =>
            t.id === tournament.id ? { ...t, registeredCount: t.registeredCount + 1 } : t
          )
        );
        showToast('Registration submitted! Status: Pending admin approval.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `tournamentRegistrations/${id}`);
      }
    },
    [user, showToast]
  );

  const updateRegistrationStatus = useCallback(
    async (regId: string, status: 'approved' | 'rejected') => {
      if (!isAdmin) return;
      try {
        await updateDoc(doc(db, 'tournamentRegistrations', regId), {
          status,
          updatedAt: serverTimestamp(),
        });
        setRegistrations((prev) => prev.map((r) => (r.id === regId ? { ...r, status } : r)));
        showToast(`Registration marked ${status}.`, 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `tournamentRegistrations/${regId}`);
      }
    },
    [isAdmin, showToast]
  );

  const createCommunityPost = useCallback(
    async ({ gameSlug, content, imageUrl }: { gameSlug: string; content: string; imageUrl?: string }) => {
      if (!user || !profile) {
        showToast('Sign in with Google to publish a community post.', 'error');
        return;
      }
      const id = `post-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
      const post: CommunityPost = {
        id,
        authorId: user.uid,
        authorName: profile.username,
        authorGamerId: profile.gamerId,
        authorAvatar: profile.photoURL,
        authorPremium: profile.isPremium,
        gameSlug,
        content: content.trim().slice(0, 1500),
        imageUrl: imageUrl?.trim().slice(0, 500) || '',
        likesCount: 0,
        commentsCount: 0,
        status: 'active',
        createdAt: new Date().toISOString(),
      };
      try {
        await setDoc(doc(db, 'communityPosts', id), {
          authorId: user.uid,
          authorName: post.authorName.slice(0, 60),
          authorAvatar: (post.authorAvatar || '').slice(0, 500),
          gameSlug: post.gameSlug.slice(0, 64),
          content: post.content,
          imageUrl: post.imageUrl || '',
          likesCount: 0,
          commentsCount: 0,
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setPosts((prev) => [post, ...prev]);
        showToast('Post published to the community feed.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `communityPosts/${id}`);
      }
    },
    [user, profile, showToast]
  );

  const toggleLikePost = useCallback(
    async (postId: string) => {
      if (!user) {
        showToast('Sign in with Google to like community posts.', 'info');
        return;
      }
      const target = posts.find((p) => p.id === postId);
      if (!target) return;
      const nextLikes = target.likesCount + 1;
      setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, likesCount: nextLikes } : p)));
      if (!target.isSample) {
        try {
          await updateDoc(doc(db, 'communityPosts', postId), {
            likesCount: nextLikes,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `communityPosts/${postId}`);
        }
      }
    },
    [user, posts, showToast]
  );

  const reportContent = useCallback(
    async ({
      targetType,
      targetId,
      reason,
      details,
    }: {
      targetType: 'post' | 'comment' | 'user';
      targetId: string;
      reason: string;
      details?: string;
    }) => {
      if (!user) {
        showToast('Sign in to report content for moderation.', 'error');
        return;
      }
      const id = `rep-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      try {
        await setDoc(doc(db, 'reports', id), {
          reporterId: user.uid,
          targetType,
          targetId: targetId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128) || 'unknown',
          reason: reason.slice(0, 120),
          details: (details || '').slice(0, 500),
          status: 'open',
          createdAt: serverTimestamp(),
        });
        showToast('Report submitted to Nur PlayZ moderators.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `reports/${id}`);
      }
    },
    [user, showToast]
  );

  const addStoreProduct = useCallback(
    async (product: Omit<StoreProduct, 'id'>) => {
      const id = `prod-${toSafeSlug(product.name).slice(0, 36)}-${Date.now().toString(36)}`;
      const next: StoreProduct = { ...product, id, isSample: false };
      if (isAdmin) {
        try {
          await setDoc(doc(db, 'storeProducts', id), {
            name: next.name.slice(0, 120),
            category: next.category.slice(0, 60),
            description: next.description.slice(0, 1500),
            priceInr: next.priceInr,
            stock: next.stock,
            imageUrl: next.imageUrl.slice(0, 500),
            active: next.active,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, `storeProducts/${id}`);
        }
      }
      setProducts((prev) => [next, ...prev]);
      showToast(`Product "${next.name}" added to Gaming Store.`, 'success');
    },
    [isAdmin, showToast]
  );

  const placeDemoOrder = useCallback(
    async (customerName: string): Promise<StoreOrder> => {
      if (!user) {
        throw new Error('Please sign in with Google before placing a demo order.');
      }
      const itemsCount = cart.reduce((sum, i) => sum + i.quantity, 0);
      const totalInr = cart.reduce((sum, i) => sum + i.product.priceInr * i.quantity, 0);
      const id = `ord-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      const order: StoreOrder = {
        id,
        userId: user.uid,
        customerName: customerName.trim().slice(0, 80),
        itemsCount,
        totalInr,
        status: 'demo_pending',
        paymentMode: 'demo',
        createdAt: new Date().toISOString(),
      };
      try {
        await setDoc(doc(db, 'orders', id), {
          userId: user.uid,
          customerName: order.customerName,
          itemsCount: order.itemsCount,
          totalInr: order.totalInr,
          status: 'demo_pending',
          paymentMode: 'demo',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setOrders((prev) => [order, ...prev]);
        clearCart();
        showToast('Demo order recorded safely (no real payment charged).', 'success');
        return order;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `orders/${id}`);
      }
    },
    [user, cart, clearCart, showToast]
  );

  const saveSocialLinks = useCallback(
    async (links: SocialLinksConfig) => {
      setSocialLinks(links);
      if (isAdmin) {
        try {
          await setDoc(doc(db, 'siteConfig', 'social'), {
            ...links,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, 'siteConfig/social');
        }
      }
      showToast('Social media & contact links saved.', 'success');
    },
    [isAdmin, showToast]
  );

  const saveAdSenseConfig = useCallback(
    async (config: AdSenseConfig) => {
      setAdsenseConfig(config);
      if (isAdmin) {
        try {
          await setDoc(doc(db, 'siteConfig', 'adsense'), {
            ...config,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, 'siteConfig/adsense');
        }
      }
      showToast('AdSense configuration updated.', 'success');
    },
    [isAdmin, showToast]
  );

  const updateLegalPage = useCallback(
    async (slug: string, updated: LegalPageContent) => {
      setLegalPages((prev) => prev.map((p) => (p.slug === slug ? updated : p)));
      if (isAdmin) {
        try {
          await setDoc(
            doc(db, 'siteConfig', 'legal'),
            {
              [slug]: updated,
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, 'siteConfig/legal');
        }
      }
      showToast(`Legal page "${updated.title}" saved.`, 'success');
    },
    [isAdmin, showToast]
  );

  const submitContactMessage = useCallback(
    async (input: { name: string; email: string; subject: string; message: string }) => {
      const id = `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      try {
        await setDoc(doc(db, 'contactMessages', id), {
          name: input.name.trim().slice(0, 80),
          email: input.email.trim().slice(0, 160),
          subject: input.subject.trim().slice(0, 120),
          message: input.message.trim().slice(0, 2000),
          createdAt: serverTimestamp(),
        });
        showToast('Message received by Nur PlayZ support.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `contactMessages/${id}`);
      }
    },
    [showToast]
  );

  const triggerYouTubeSync = useCallback(
    async (channelId?: string): Promise<YouTubeSyncState> => {
      const res = await fetch('/api/youtube/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channelId }),
      });
      const data = (await res.json()) as YouTubeSyncState;
      setYoutubeState(data);
      if (data.error) {
        showToast(data.error, 'error');
      } else if (!data.configured) {
        showToast('YouTube API key not configured on server yet.', 'info');
      } else {
        showToast(`Synced ${data.videos.length} videos & ${data.shorts.length} Shorts.`, 'success');
      }
      return data;
    },
    [showToast]
  );

  const refreshLiveAutoStatus = useCallback(
    async (force = true) => {
      setLiveLoading(true);
      try {
        const res = await fetch(`/api/live/status${force ? '?force=1' : ''}`);
        if (!res.ok) throw new Error('Live status API unavailable in static mode.');
        const data = (await res.json()) as LiveAutoStatus;
        setLiveAutoStatus(data);
        if (data.youtube.isLive && data.youtube.videoId) {
          showToast(`Verified YouTube Live detected: ${data.youtube.title}`, 'success');
        } else {
          showToast(data.youtube.message, 'info');
        }
      } catch {
        showToast('Automatic live API check unavailable; manual Admin Live controls are active.', 'info');
      } finally {
        setLiveLoading(false);
      }
    },
    [showToast]
  );

  const saveLiveStream = useCallback(
    async (input: Omit<LiveStreamItem, 'id'> & { id?: string }) => {
      const check = validateLiveStreamInput(input);
      if (!check.valid) {
        showToast(check.error || 'Invalid live stream details.', 'error');
        throw new Error(check.error || 'Invalid live stream details.');
      }
      const isEdit = Boolean(input.id);
      const id =
        input.id || `stream-${toSafeSlug(input.title).slice(0, 24) || 'live'}-${Date.now().toString(36)}`;
      const item: LiveStreamItem = {
        id,
        platform: input.platform,
        title: input.title.trim().slice(0, 140),
        description: (input.description || '').trim().slice(0, 1200),
        streamUrl: input.streamUrl.trim().slice(0, 500),
        embedUrl: (input.embedUrl || '').trim().slice(0, 500),
        thumbnailUrl: (input.thumbnailUrl || '').trim().slice(0, 500),
        status: input.status,
        scheduledAt: (input.scheduledAt || '').trim().slice(0, 64),
        announcement: (input.announcement || '').trim().slice(0, 400),
        featured: Boolean(input.featured),
        gameLabel: (input.gameLabel || '').trim().slice(0, 80),
        updatedAt: new Date().toISOString(),
      };

      setLiveStreams((prev) => {
        const cleaned = item.featured ? prev.map((s) => ({ ...s, featured: false })) : prev;
        const exists = cleaned.some((s) => s.id === id);
        return exists ? cleaned.map((s) => (s.id === id ? item : s)) : [item, ...cleaned];
      });

      if (isAdmin) {
        try {
          const payload = {
            platform: item.platform,
            title: item.title,
            description: item.description,
            streamUrl: item.streamUrl,
            embedUrl: item.embedUrl || '',
            thumbnailUrl: item.thumbnailUrl,
            status: item.status,
            scheduledAt: item.scheduledAt || '',
            announcement: item.announcement || '',
            featured: item.featured,
            gameLabel: item.gameLabel || '',
            updatedAt: serverTimestamp(),
          };
          const existingSnap = isEdit ? await getDoc(doc(db, 'liveStreams', id)) : null;
          if (existingSnap?.exists()) {
            await updateDoc(doc(db, 'liveStreams', id), payload);
          } else {
            await setDoc(doc(db, 'liveStreams', id), {
              ...payload,
              createdAt: serverTimestamp(),
            });
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `liveStreams/${id}`);
        }
      }
      showToast(isEdit ? 'Live stream updated.' : 'Live stream saved.', 'success');
    },
    [isAdmin, showToast]
  );

  const updateLiveStreamStatus = useCallback(
    async (streamId: string, status: LiveStreamStatus) => {
      const target = liveStreams.find((s) => s.id === streamId);
      if (!target) return;
      await saveLiveStream({ ...target, status });
    },
    [liveStreams, saveLiveStream]
  );

  const featureLiveStream = useCallback(
    async (streamId: string) => {
      const target = liveStreams.find((s) => s.id === streamId);
      if (!target) return;
      await saveLiveStream({ ...target, featured: true });
    },
    [liveStreams, saveLiveStream]
  );

  const deleteLiveStream = useCallback(
    async (streamId: string) => {
      setLiveStreams((prev) => prev.filter((s) => s.id !== streamId));
      if (isAdmin) {
        try {
          await deleteDoc(doc(db, 'liveStreams', streamId));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, `liveStreams/${streamId}`);
        }
      }
      showToast('Stream removed.', 'info');
    },
    [isAdmin, showToast]
  );

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        authReady,
        user,
        profile,
        isAdmin,
        signInWithGoogle,
        logout,
        updateProfile,
        games,
        articles,
        tournaments,
        registrations,
        posts,
        products,
        orders,
        donations,
        premiumPlans,
        legalPages,
        adsenseConfig,
        socialLinks,
        integrations,
        youtubeState,
        liveStreams,
        liveAutoStatus,
        liveLoading,
        cart,
        cartOpen,
        setCartOpen,
        addToCart,
        updateCartQty,
        clearCart,
        toast,
        showToast,
        addGameHub,
        saveArticle,
        deleteArticle,
        addTournament,
        registerForTournament,
        updateRegistrationStatus,
        createCommunityPost,
        toggleLikePost,
        reportContent,
        addStoreProduct,
        placeDemoOrder,
        saveSocialLinks,
        saveAdSenseConfig,
        updateLegalPage,
        submitContactMessage,
        triggerYouTubeSync,
        saveLiveStream,
        updateLiveStreamStatus,
        featureLiveStream,
        deleteLiveStream,
        refreshLiveAutoStatus,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
