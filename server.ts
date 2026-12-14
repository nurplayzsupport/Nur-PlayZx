import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const app = express();
app.set('trust proxy', 1);

// Capture raw body for Razorpay webhook signature verification
app.use(
  express.json({
    limit: '256kb',
    verify: (req: express.Request & { rawBody?: Buffer }, _res, buf) => {
      req.rawBody = buf;
    },
  })
);

// Simple in-memory sliding-window rate limiter per IP & route group
const rateBuckets = new Map<string, number[]>();
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const list = (rateBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
  if (list.length >= maxRequests) {
    rateBuckets.set(key, list);
    return false;
  }
  list.push(now);
  rateBuckets.set(key, list);
  return true;
}

// YouTube sync cache & audit logs (never invents fake video IDs)
interface YouTubeVideoItem {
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

interface SyncLogEntry {
  timestamp: string;
  status: 'success' | 'error' | 'not_configured';
  channelId: string;
  videosFetched: number;
  shortsFetched: number;
  message: string;
}

const youtubeState: {
  lastSyncedAt: string | null;
  channelId: string;
  videos: YouTubeVideoItem[];
  shorts: YouTubeVideoItem[];
  logs: SyncLogEntry[];
} = {
  lastSyncedAt: null,
  channelId: process.env.YOUTUBE_CHANNEL_ID?.trim() || '',
  videos: [],
  shorts: [],
  logs: [],
};

function parseIsoDurationToSeconds(iso: string): number {
  const match = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso || '');
  if (!match) return 0;
  const h = Number(match[1] || 0);
  const m = Number(match[2] || 0);
  const s = Number(match[3] || 0);
  return h * 3600 + m * 60 + s;
}

function classifyGamingVideoCategory(title: string): string {
  const lower = title.toLowerCase();
  if (lower.includes('free fire max')) return 'Free Fire MAX';
  if (lower.includes('free fire')) return 'Free Fire India';
  if (lower.includes('gangstar') || lower.includes('mirage')) return 'Gangstar Mirage City';
  if (lower.includes('tournament') || lower.includes('scrim') || lower.includes('custom')) return 'Tournaments';
  if (lower.includes('tips') || lower.includes('sensitivity') || lower.includes('guide')) return 'Guides & Tips';
  return 'Gaming Highlights';
}

async function runYouTubeSync(requestedChannelId?: string) {
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  const channelId = (requestedChannelId || youtubeState.channelId || process.env.YOUTUBE_CHANNEL_ID || '').trim();

  if (!apiKey) {
    const entry: SyncLogEntry = {
      timestamp: new Date().toISOString(),
      status: 'not_configured',
      channelId,
      videosFetched: 0,
      shortsFetched: 0,
      message: 'YOUTUBE_API_KEY is not configured in server environment secrets.',
    };
    youtubeState.logs = [entry, ...youtubeState.logs].slice(0, 20);
    return { configured: false, ...youtubeState };
  }

  if (!/^UC[a-zA-Z0-9_-]{22}$/.test(channelId)) {
    const entry: SyncLogEntry = {
      timestamp: new Date().toISOString(),
      status: 'error',
      channelId,
      videosFetched: 0,
      shortsFetched: 0,
      message: 'Invalid YouTube Channel ID format. Channel IDs start with "UC" followed by 22 characters.',
    };
    youtubeState.logs = [entry, ...youtubeState.logs].slice(0, 20);
    return { configured: true, error: entry.message, ...youtubeState };
  }

  try {
    const searchUrl = new URL('https://www.googleapis.com/youtube/v3/search');
    searchUrl.searchParams.set('part', 'snippet');
    searchUrl.searchParams.set('channelId', channelId);
    searchUrl.searchParams.set('maxResults', '18');
    searchUrl.searchParams.set('order', 'date');
    searchUrl.searchParams.set('type', 'video');
    searchUrl.searchParams.set('key', apiKey);

    const searchResp = await fetch(searchUrl.toString());
    if (!searchResp.ok) {
      const errText = await searchResp.text();
      throw new Error(`YouTube Search API error (${searchResp.status}): ${errText.slice(0, 180)}`);
    }

    const searchData = (await searchResp.json()) as {
      items?: Array<{ id?: { videoId?: string }; snippet?: { title?: string; description?: string; publishedAt?: string; thumbnails?: { high?: { url?: string }; medium?: { url?: string } } } }>;
    };

    const videoIds = (searchData.items || [])
      .map((item) => item.id?.videoId)
      .filter((id): id is string => Boolean(id && /^[a-zA-Z0-9_-]{11}$/.test(id)));

    if (videoIds.length === 0) {
      youtubeState.channelId = channelId;
      youtubeState.videos = [];
      youtubeState.shorts = [];
      youtubeState.lastSyncedAt = new Date().toISOString();
      youtubeState.logs = [
        {
          timestamp: youtubeState.lastSyncedAt,
          status: 'success' as const,
          channelId,
          videosFetched: 0,
          shortsFetched: 0,
          message: 'Connected successfully, but no public videos were returned for this channel.',
        },
        ...youtubeState.logs,
      ].slice(0, 20);
      return { configured: true, ...youtubeState };
    }

    const detailsUrl = new URL('https://www.googleapis.com/youtube/v3/videos');
    detailsUrl.searchParams.set('part', 'contentDetails,snippet');
    detailsUrl.searchParams.set('id', videoIds.join(','));
    detailsUrl.searchParams.set('key', apiKey);

    const detailsResp = await fetch(detailsUrl.toString());
    if (!detailsResp.ok) {
      throw new Error(`YouTube Videos API error (${detailsResp.status})`);
    }
    const detailsData = (await detailsResp.json()) as {
      items?: Array<{
        id: string;
        snippet?: { title?: string; description?: string; publishedAt?: string; thumbnails?: { high?: { url?: string }; medium?: { url?: string } } };
        contentDetails?: { duration?: string };
      }>;
    };

    const parsed: YouTubeVideoItem[] = (detailsData.items || []).map((item) => {
      const durationSeconds = parseIsoDurationToSeconds(item.contentDetails?.duration || '');
      const title = item.snippet?.title || 'Untitled Video';
      const isShort = durationSeconds > 0 && durationSeconds <= 61;
      return {
        id: item.id,
        title,
        description: (item.snippet?.description || '').slice(0, 240),
        thumbnail: item.snippet?.thumbnails?.high?.url || item.snippet?.thumbnails?.medium?.url || '',
        publishedAt: item.snippet?.publishedAt || new Date().toISOString(),
        durationSeconds,
        isShort,
        category: classifyGamingVideoCategory(title),
        watchUrl: isShort ? `https://www.youtube.com/shorts/${item.id}` : `https://www.youtube.com/watch?v=${item.id}`,
      };
    });

    youtubeState.channelId = channelId;
    youtubeState.videos = parsed.filter((v) => !v.isShort);
    youtubeState.shorts = parsed.filter((v) => v.isShort);
    youtubeState.lastSyncedAt = new Date().toISOString();
    youtubeState.logs = [
      {
        timestamp: youtubeState.lastSyncedAt,
        status: 'success' as const,
        channelId,
        videosFetched: youtubeState.videos.length,
        shortsFetched: youtubeState.shorts.length,
        message: `Synced ${youtubeState.videos.length} videos and ${youtubeState.shorts.length} Shorts via official YouTube Data API v3.`,
      },
      ...youtubeState.logs,
    ].slice(0, 20);

    return { configured: true, ...youtubeState };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown YouTube sync error';
    youtubeState.logs = [
      {
        timestamp: new Date().toISOString(),
        status: 'error' as const,
        channelId,
        videosFetched: 0,
        shortsFetched: 0,
        message,
      },
      ...youtubeState.logs,
    ].slice(0, 20);
    return { configured: true, error: message, ...youtubeState };
  }
}

// Scheduled YouTube sync every 6 hours when both credentials exist
if (process.env.YOUTUBE_API_KEY && process.env.YOUTUBE_CHANNEL_ID) {
  runYouTubeSync(process.env.YOUTUBE_CHANNEL_ID).catch(() => {});
  setInterval(() => {
    runYouTubeSync().catch(() => {});
  }, 6 * 60 * 60 * 1000);
}

// 1. Non-sensitive integration status endpoint
app.get('/api/integrations/status', (req, res) => {
  const youtubeConfigured = Boolean(process.env.YOUTUBE_API_KEY?.trim());
  const razorpayConfigured = Boolean(process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim());
  const adsensePublisherId = process.env.ADSENSE_PUBLISHER_ID?.trim() || '';
  const adsenseConfigured = /^ca-pub-\d{16}$/.test(adsensePublisherId);
  const httpsActive = req.protocol === 'https' || req.headers['x-forwarded-proto'] === 'https';

  res.json({
    youtubeConfigured,
    youtubeChannelId: youtubeState.channelId,
    razorpayConfigured,
    razorpayKeyId: razorpayConfigured ? process.env.RAZORPAY_KEY_ID : null,
    adsenseConfigured,
    httpsActive,
  });
});

// 2. YouTube Data API routes
app.get('/api/youtube/videos', (_req, res) => {
  res.json({
    configured: Boolean(process.env.YOUTUBE_API_KEY?.trim()),
    ...youtubeState,
  });
});

app.post('/api/youtube/sync', async (req, res) => {
  const clientIp = req.ip || 'unknown';
  if (!checkRateLimit(`yt:${clientIp}`, 10, 60_000)) {
    return res.status(429).json({ error: 'Sync rate limit exceeded. Wait 1 minute before retrying.' });
  }
  const channelId = typeof req.body?.channelId === 'string' ? req.body.channelId.trim() : undefined;
  const result = await runYouTubeSync(channelId);
  res.json(result);
});

// 2b. Official Multi-Platform Live Broadcast Status Check (Respects API quotas; never fakes live status)
const liveStatusCache: {
  checkedAtMs: number;
  payload: Record<string, unknown> | null;
} = {
  checkedAtMs: 0,
  payload: null,
};

app.get('/api/live/status', async (req, res) => {
  const force = req.query.force === '1';
  const now = Date.now();
  if (!force && liveStatusCache.payload && now - liveStatusCache.checkedAtMs < 60_000) {
    return res.json(liveStatusCache.payload);
  }

  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  const requestedChannelId =
    typeof req.query.channelId === 'string' ? req.query.channelId.trim() : '';
  const channelId =
    requestedChannelId || youtubeState.channelId || process.env.YOUTUBE_CHANNEL_ID?.trim() || '';

  let youtubeResult: {
    configured: boolean;
    isLive: boolean;
    videoId?: string;
    title?: string;
    thumbnailUrl?: string;
    watchUrl?: string;
    message: string;
  } = {
    configured: Boolean(apiKey && /^UC[a-zA-Z0-9_-]{22}$/.test(channelId)),
    isLive: false,
    message:
      'Add YOUTUBE_API_KEY and your YouTube Channel ID to enable official YouTube live broadcast auto-detection, or toggle Live status manually in the Admin Dashboard.',
  };

  if (apiKey && /^UC[a-zA-Z0-9_-]{22}$/.test(channelId)) {
    try {
      const liveUrl = new URL('https://www.googleapis.com/youtube/v3/search');
      liveUrl.searchParams.set('part', 'snippet');
      liveUrl.searchParams.set('channelId', channelId);
      liveUrl.searchParams.set('eventType', 'live');
      liveUrl.searchParams.set('type', 'video');
      liveUrl.searchParams.set('maxResults', '1');
      liveUrl.searchParams.set('key', apiKey);

      const resp = await fetch(liveUrl.toString());
      if (!resp.ok) {
        youtubeResult = {
          configured: false,
          isLive: false,
          message:
            'Automatic YouTube live detection is standby until an authorized YouTube Data API v3 key & Channel ID are configured. Manual Admin Live toggle is active.',
        };
      } else {
        const data = (await resp.json()) as {
          items?: Array<{
            id?: { videoId?: string };
            snippet?: {
              title?: string;
              thumbnails?: { high?: { url?: string }; medium?: { url?: string } };
            };
          }>;
        };
        const active = data.items?.[0];
        const videoId = active?.id?.videoId;
        if (videoId && /^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
          youtubeResult = {
            configured: true,
            isLive: true,
            videoId,
            title: active.snippet?.title || 'Nur PlayZ Live Broadcast',
            thumbnailUrl:
              active.snippet?.thumbnails?.high?.url ||
              active.snippet?.thumbnails?.medium?.url ||
              '',
            watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
            message: 'Verified live broadcast detected via official YouTube Data API v3.',
          };
        } else {
          youtubeResult = {
            configured: true,
            isLive: false,
            message: 'No active YouTube livestream detected on the configured channel right now.',
          };
        }
      }
    } catch {
      youtubeResult = {
        configured: true,
        isLive: false,
        message: 'Could not reach YouTube Data API right now. Manual Admin Live toggle remains available.',
      };
    }
  }

  const payload = {
    checkedAt: new Date().toISOString(),
    youtube: youtubeResult,
    facebook: {
      supportedAuto: false,
      message:
        'Automatic Facebook Live detection requires an authorized Meta Page Access Token. Use the Admin Live toggle and paste the official Facebook Live video URL.',
    },
    kick: {
      channelSlug: 'nurplayzx',
      embedUrl: 'https://player.kick.com/nurplayzx?autoplay=false&muted=true',
      watchUrl: 'https://kick.com/nurplayzx',
      message:
        'Official Kick player embed supported for kick.com/nurplayzx. Use the Admin Live toggle to feature active Kick streams.',
    },
    instagram: {
      profileUrl: 'https://www.instagram.com/nurplayzx',
      embedSupported: false as const,
      message:
        'Instagram Live does not support public third-party website embedding. Viewers watch directly on Instagram via the official profile button.',
    },
  };

  liveStatusCache.checkedAtMs = now;
  liveStatusCache.payload = payload;
  return res.json(payload);
});

// 4. Razorpay Order Creation & Cryptographic Payment Verification
app.post('/api/payments/create-order', async (req, res) => {
  const clientIp = req.ip || 'unknown';
  if (!checkRateLimit(`pay:${clientIp}`, 15, 60_000)) {
    return res.status(429).json({ error: 'Too many payment requests. Please wait a minute.' });
  }

  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  const amountInr = Number(req.body?.amountInr);
  const purpose = typeof req.body?.purpose === 'string' ? req.body.purpose.slice(0, 60) : 'support';

  if (!Number.isFinite(amountInr) || amountInr < 10 || amountInr > 500000) {
    return res.status(400).json({ error: 'Amount must be between ₹10 and ₹5,00,000.' });
  }

  if (!keyId || !keySecret) {
    return res.status(503).json({
      configured: false,
      error: 'Live Razorpay credentials are not configured on the server yet. Real payments cannot be processed until RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are added.',
    });
  }

  try {
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const orderResp = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(amountInr * 100),
        currency: 'INR',
        receipt: `nurplayz_${purpose}_${Date.now()}`,
        notes: { purpose },
      }),
    });

    if (!orderResp.ok) {
      return res.status(502).json({ error: 'Failed to create payment order with Razorpay.' });
    }
    const order = await orderResp.json();
    return res.json({ configured: true, keyId, order });
  } catch {
    return res.status(502).json({ error: 'Network error contacting Razorpay.' });
  }
});

app.post('/api/payments/verify', (req, res) => {
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keySecret) {
    return res.status(503).json({ verified: false, error: 'Payment gateway secret is not configured.' });
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
  if (
    typeof razorpay_order_id !== 'string' ||
    typeof razorpay_payment_id !== 'string' ||
    typeof razorpay_signature !== 'string'
  ) {
    return res.status(400).json({ verified: false, error: 'Missing required payment verification parameters.' });
  }

  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const receivedBuf = Buffer.from(razorpay_signature, 'utf8');
  const verified =
    expectedBuf.length === receivedBuf.length && crypto.timingSafeEqual(expectedBuf, receivedBuf);

  if (!verified) {
    return res.status(400).json({ verified: false, error: 'Payment signature verification failed.' });
  }
  return res.json({ verified: true, paymentId: razorpay_payment_id });
});

app.post('/api/payments/webhook', (req: express.Request & { rawBody?: Buffer }, res) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  const signature = req.headers['x-razorpay-signature'];
  if (!webhookSecret || typeof signature !== 'string' || !req.rawBody) {
    return res.status(400).json({ error: 'Webhook verification unavailable or invalid signature.' });
  }

  const expected = crypto.createHmac('sha256', webhookSecret).update(req.rawBody).digest('hex');
  const expectedBuf = Buffer.from(expected, 'utf8');
  const sigBuf = Buffer.from(signature, 'utf8');
  if (expectedBuf.length !== sigBuf.length || !crypto.timingSafeEqual(expectedBuf, sigBuf)) {
    return res.status(401).json({ error: 'Invalid webhook signature.' });
  }
  return res.json({ received: true });
});

// 5. SEO: robots.txt, sitemap.xml, and ads.txt
app.get('/robots.txt', (req, res) => {
  const baseUrl = process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
    ? process.env.APP_URL.replace(/\/+$/, '')
    : `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /api/',
      '',
      'User-agent: Mediapartners-Google',
      'Allow: /',
      '',
      `Sitemap: ${baseUrl}/sitemap.xml`,
    ].join('\n')
  );
});

app.get('/sitemap.xml', (req, res) => {
  const baseUrl = process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
    ? process.env.APP_URL.replace(/\/+$/, '')
    : `${req.protocol}://${req.get('host')}`;
  const today = new Date().toISOString().split('T')[0];
  const paths = [
    '/',
    '/live',
    '/social',
    '/games',
    '/games/free-fire-india',
    '/games/free-fire-max',
    '/games/gangstar-mirage-city',
    '/news',
    '/tournaments',
    '/videos',
    '/shorts',
    '/online-games',
    '/community',
    '/store',
    '/premium',
    '/donate',
    '/about',
    '/contact',
    '/legal/privacy-policy',
    '/legal/terms',
    '/legal/disclaimer',
    '/legal/cookie-policy',
    '/legal/data-protection',
    '/legal/community-guidelines',
    '/legal/dmca',
    '/legal/advertising-disclosure',
    '/legal/donation-policy',
    '/legal/refund-policy',
    '/legal/premium-terms',
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths
  .map(
    (route) => `  <url>
    <loc>${baseUrl}${route}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${route === '/' || route === '/news' || route === '/tournaments' ? 'daily' : 'weekly'}</changefreq>
    <priority>${route === '/' ? '1.0' : route.startsWith('/games') ? '0.9' : '0.7'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  res.type('application/xml').send(xml);
});

app.get('/ads.txt', (_req, res) => {
  const pubId = process.env.ADSENSE_PUBLISHER_ID?.trim() || '';
  if (/^ca-pub-\d{16}$/.test(pubId)) {
    const cleanId = pubId.replace(/^ca-/, '');
    res.type('text/plain').send(`google.com, ${cleanId}, DIRECT, f08c47fec0942fa0\n`);
  } else {
    res
      .type('text/plain')
      .send(
        '# Nur PlayZ ads.txt — Not yet configured.\n# After Google AdSense approval, set ADSENSE_PUBLISHER_ID (ca-pub-XXXXXXXXXXXXXXXX) in server environment secrets.\n'
      );
  }
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nur PlayZ server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
