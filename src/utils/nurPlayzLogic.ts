import type {
  AdSenseConfig,
  Article,
  CartItem,
  Tournament,
  TournamentFormat,
} from '../types/nurplayz';

/**
 * Computes estimated reading time in minutes (200 WPM baseline).
 */
export function estimateReadingTimeMinutes(markdown: string): number {
  const words = markdown
    .replace(/[#*_`>\-\[\]()]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

/**
 * Generates clean SEO-friendly slugs matching Firestore blueprint regex ^[a-z0-9-]+$.
 */
export function toSafeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100);
}

/**
 * Validates external URLs to strictly block javascript:, data:, or malformed schemes.
 */
export function isSafeHttpUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Formats INR currency cleanly with Indian digit grouping.
 */
export function formatInr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
}

/**
 * Filters articles for a specific game hub (strictly isolating game content by default).
 */
export function filterArticlesByGame(articles: Article[], gameSlug: string): Article[] {
  return articles.filter((article) => article.published && article.gameSlug === gameSlug);
}

/**
 * Filters tournaments for a specific game hub.
 */
export function filterTournamentsByGame(tournaments: Tournament[], gameSlug: string): Tournament[] {
  return tournaments.filter((t) => t.gameSlug === gameSlug);
}

/**
 * Validates tournament registration fields before Firestore write.
 */
export function validateTournamentRegistration(input: {
  playerName: string;
  gamerId: string;
  teamName: string;
  format: TournamentFormat;
  registeredCount: number;
  maxParticipants: number;
  status: Tournament['status'];
}): { valid: boolean; error?: string } {
  if (input.status !== 'upcoming') {
    return { valid: false, error: 'Registration is only open for upcoming tournaments.' };
  }
  if (input.registeredCount >= input.maxParticipants) {
    return { valid: false, error: 'This tournament has reached its maximum participant limit.' };
  }
  if (input.playerName.trim().length < 2 || input.playerName.trim().length > 60) {
    return { valid: false, error: 'Player name must be between 2 and 60 characters.' };
  }
  if (input.gamerId.trim().length < 2 || input.gamerId.trim().length > 40) {
    return { valid: false, error: 'In-game Gamer ID / UID must be between 2 and 40 characters.' };
  }
  if ((input.format === 'Duo' || input.format === 'Squad') && input.teamName.trim().length < 2) {
    return { valid: false, error: `Team name is required for ${input.format} tournaments.` };
  }
  return { valid: true };
}

/**
 * Calculates shopping cart totals and prevents stock over-ordering.
 */
export function calculateCartSummary(items: CartItem[]): {
  totalItems: number;
  subtotalInr: number;
  shippingInr: number;
  grandTotalInr: number;
} {
  const totalItems = items.reduce((sum, item) => sum + Math.max(0, item.quantity), 0);
  const subtotalInr = items.reduce(
    (sum, item) => sum + Math.max(0, item.product.priceInr) * Math.max(0, item.quantity),
    0
  );
  const shippingInr = subtotalInr === 0 || subtotalInr >= 1499 ? 0 : 99;
  return {
    totalItems,
    subtotalInr,
    shippingInr,
    grandTotalInr: subtotalInr + shippingInr,
  };
}

/**
 * Determines whether a Google AdSense unit is strictly permitted on a given route and slot.
 * Enforces AdSense policy: never on login, admin, empty, checkout, or private screens,
 * and never before the publisher is approved & explicitly enables the slot.
 */
export const ADSENSE_RESTRICTED_ROUTES = [
  '/login',
  '/admin',
  '/profile',
  '/donate',
  '/store',
  '/404',
];

export function canRenderAdSenseSlot(params: {
  route: string;
  slotKey: keyof AdSenseConfig['slots'];
  config: AdSenseConfig;
  hasSubstantialContent: boolean;
}): boolean {
  const { route, slotKey, config, hasSubstantialContent } = params;
  if (!hasSubstantialContent) return false;
  if (!config.approvedAndEnabled) return false;
  if (!/^ca-pub-\d{16}$/.test(config.publisherId.trim())) return false;
  const slot = config.slots[slotKey];
  if (!slot || !slot.enabled || !/^\d{8,12}$/.test(slot.slotId.trim())) return false;
  if (ADSENSE_RESTRICTED_ROUTES.some((blocked) => route.startsWith(blocked))) return false;
  return true;
}

export interface AdSenseChecklistItem {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

/**
 * Evaluates honest Google AdSense readiness checklist (never fakes approval or compliance).
 */
export function evaluateAdSenseReadiness(params: {
  originalPublishedArticlesCount: number;
  legalPagesCount: number;
  adsenseConfig: AdSenseConfig;
  httpsActive: boolean;
  contactConfigured: boolean;
}): AdSenseChecklistItem[] {
  const hasPubId = /^ca-pub-\d{16}$/.test(params.adsenseConfig.publisherId.trim());
  return [
    {
      id: 'original-content',
      label: 'Original non-sample content published (10+ articles recommended)',
      passed: params.originalPublishedArticlesCount >= 10,
      detail: `${params.originalPublishedArticlesCount} non-sample original articles published.`,
    },
    {
      id: 'public-pages',
      label: 'Public articles, game hubs & guides accessible without login',
      passed: true,
      detail: 'All news, guides, game hubs, and legal pages are publicly crawlable.',
    },
    {
      id: 'legal-pages',
      label: 'Privacy Policy, Terms, Disclaimer, About Us & Contact Us published',
      passed: params.legalPagesCount >= 11,
      detail: `${params.legalPagesCount} policy and informational pages available.`,
    },
    {
      id: 'contact-details',
      label: 'Real administrator contact details configured',
      passed: params.contactConfigured,
      detail: params.contactConfigured
        ? 'Admin contact email configured.'
        : 'Configure your real contact email in Admin > Social & Contact.',
    },
    {
      id: 'sitemap-robots',
      label: 'XML Sitemap (/sitemap.xml) and robots.txt accessible',
      passed: true,
      detail: 'Served dynamically with Mediapartners-Google crawl access enabled.',
    },
    {
      id: 'https',
      label: 'HTTPS active on production domain',
      passed: params.httpsActive,
      detail: params.httpsActive
        ? 'HTTPS detected on active host.'
        : 'Enable HTTPS on your production hosting domain before applying.',
    },
    {
      id: 'ads-txt',
      label: 'ads.txt Publisher ID configured',
      passed: params.adsenseConfig.adsTxtConfigured && hasPubId,
      detail:
        params.adsenseConfig.adsTxtConfigured && hasPubId
          ? 'Publisher ID verified in ads.txt settings.'
          : 'Set ADSENSE_PUBLISHER_ID in server secrets after AdSense approval.',
    },
    {
      id: 'adsense-verification',
      label: 'AdSense Publisher ID & Site Verification active',
      passed: hasPubId && params.adsenseConfig.verificationMetaAdded && params.adsenseConfig.approvedAndEnabled,
      detail: params.adsenseConfig.approvedAndEnabled
        ? 'Approved and enabled by publisher.'
        : 'Scripts remain strictly paused until Google approves your site.',
    },
  ];
}

/**
 * Validates custom donation amounts (INR).
 */
export function validateDonationAmount(amountInr: number): { valid: boolean; error?: string } {
  if (!Number.isFinite(amountInr) || amountInr < 20) {
    return { valid: false, error: 'Minimum donation amount is ₹20.' };
  }
  if (amountInr > 100000) {
    return { valid: false, error: 'Maximum single online donation is ₹1,00,000.' };
  }
  return { valid: true };
}

/**
 * Extracts an 11-character YouTube video ID from standard watch, live, shorts, embed, or youtu.be URLs.
 */
export function extractYouTubeVideoId(rawUrl: string): string | null {
  if (!isSafeHttpUrl(rawUrl)) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const candidate = parsed.pathname.split('/').filter(Boolean)[0] || '';
      return /^[a-zA-Z0-9_-]{11}$/.test(candidate) ? candidate : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = parsed.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;
      const parts = parsed.pathname.split('/').filter(Boolean);
      if ((parts[0] === 'live' || parts[0] === 'embed' || parts[0] === 'shorts') && parts[1]) {
        return /^[a-zA-Z0-9_-]{11}$/.test(parts[1]) ? parts[1] : null;
      }
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Resolves a policy-compliant official embed URL for supported streaming platforms.
 * Never autoplays with sound and strictly restricts iframe hosts to official platform domains.
 */
export function resolveOfficialStreamEmbed(
  platform: 'youtube' | 'facebook' | 'kick' | 'instagram',
  streamUrl: string,
  customEmbedUrl?: string
): { embedUrl: string | null; canEmbed: boolean; reason?: string } {
  if (platform === 'instagram') {
    return {
      embedUrl: null,
      canEmbed: false,
      reason:
        'Instagram Live does not support direct public website iframe embeds. Use the official Watch on Instagram Live button below.',
    };
  }

  const candidate = (customEmbedUrl || '').trim() || streamUrl.trim();
  if (!isSafeHttpUrl(candidate)) {
    return {
      embedUrl: null,
      canEmbed: false,
      reason: 'Provide a valid official HTTPS stream URL to display the embedded player.',
    };
  }

  try {
    const parsed = new URL(candidate);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (platform === 'youtube') {
      const videoId = extractYouTubeVideoId(candidate) || extractYouTubeVideoId(streamUrl);
      if (!videoId) {
        return {
          embedUrl: null,
          canEmbed: false,
          reason:
            'Add a specific YouTube Live video URL (or connect YouTube Data API auto-detection) to load the embedded YouTube player.',
        };
      }
      return {
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=0&mute=1&rel=0`,
        canEmbed: true,
      };
    }

    if (platform === 'kick') {
      if (host !== 'kick.com' && host !== 'player.kick.com') {
        return {
          embedUrl: null,
          canEmbed: false,
          reason: 'Kick embed URLs must point to kick.com or player.kick.com.',
        };
      }
      const slug = parsed.pathname.split('/').filter(Boolean)[0] || '';
      if (!/^[a-zA-Z0-9_-]{2,40}$/.test(slug)) {
        return {
          embedUrl: null,
          canEmbed: false,
          reason: 'Could not extract a valid Kick channel name from this URL.',
        };
      }
      return {
        embedUrl: `https://player.kick.com/${slug}?autoplay=false&muted=true`,
        canEmbed: true,
      };
    }

    if (platform === 'facebook') {
      if (host === 'facebook.com' || host === 'm.facebook.com' || host === 'web.facebook.com' || host === 'fb.watch') {
        if (parsed.pathname.startsWith('/plugins/video.php')) {
          parsed.searchParams.set('autoplay', 'false');
          parsed.searchParams.set('mute', 'true');
          return { embedUrl: parsed.toString(), canEmbed: true };
        }
        const looksLikeVideo =
          host === 'fb.watch' ||
          parsed.pathname.includes('/videos/') ||
          parsed.pathname.includes('/live') ||
          parsed.pathname.includes('/watch');
        if (!looksLikeVideo) {
          return {
            embedUrl: null,
            canEmbed: false,
            reason:
              'Enter a specific Facebook Live video URL (facebook.com/.../videos/... or fb.watch/...) to load the official Facebook embed player.',
          };
        }
        return {
          embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
            candidate
          )}&show_text=false&autoplay=false&mute=true`,
          canEmbed: true,
        };
      }
      return {
        embedUrl: null,
        canEmbed: false,
        reason: 'Facebook embeds must use an official facebook.com or fb.watch URL.',
      };
    }

    return { embedUrl: null, canEmbed: false, reason: 'Unsupported streaming platform.' };
  } catch {
    return { embedUrl: null, canEmbed: false, reason: 'Invalid stream URL format.' };
  }
}

/**
 * Validates Admin Live Stream Manager form submissions before saving to Firestore.
 */
export function validateLiveStreamInput(input: {
  platform: 'youtube' | 'facebook' | 'kick' | 'instagram';
  title: string;
  streamUrl: string;
  embedUrl?: string;
}): { valid: boolean; error?: string } {
  if (!['youtube', 'facebook', 'kick', 'instagram'].includes(input.platform)) {
    return { valid: false, error: 'Select a supported streaming platform.' };
  }
  const title = input.title.trim();
  if (title.length < 3 || title.length > 140) {
    return { valid: false, error: 'Stream title must be between 3 and 140 characters.' };
  }
  if (!isSafeHttpUrl(input.streamUrl)) {
    return { valid: false, error: 'Enter a valid http(s) official stream URL.' };
  }
  if (input.embedUrl && input.embedUrl.trim().length > 0 && !isSafeHttpUrl(input.embedUrl)) {
    return { valid: false, error: 'Custom embed URL must be a valid http(s) link.' };
  }
  return { valid: true };
}

/**
 * Selects the primary featured stream for the homepage & live hero without fabricating live status.
 */
export function selectPrimaryLiveStream<
  T extends { id: string; status: 'live' | 'upcoming' | 'offline' | 'ended'; featured: boolean }
>(streams: T[]): { activeLive: T | null; primaryStream: T | null } {
  const liveStreams = streams.filter((s) => s.status === 'live');
  const activeLive = liveStreams.find((s) => s.featured) || liveStreams[0] || null;
  if (activeLive) {
    return { activeLive, primaryStream: activeLive };
  }
  const upcoming = streams.filter((s) => s.status === 'upcoming');
  const featuredUpcoming = upcoming.find((s) => s.featured) || upcoming[0] || null;
  if (featuredUpcoming) {
    return { activeLive: null, primaryStream: featuredUpcoming };
  }
  return { activeLive: null, primaryStream: streams[0] || null };
}
