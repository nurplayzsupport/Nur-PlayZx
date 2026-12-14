import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartSummary,
  canRenderAdSenseSlot,
  estimateReadingTimeMinutes,
  evaluateAdSenseReadiness,
  filterArticlesByGame,
  filterTournamentsByGame,
  formatInr,
  isSafeHttpUrl,
  toSafeSlug,
  validateDonationAmount,
  validateTournamentRegistration,
} from './nurPlayzLogic';
import type { AdSenseConfig, Article, StoreProduct, Tournament } from '../types/nurplayz';

test('toSafeSlug produces clean lowercase Firestore-safe slugs', () => {
  assert.equal(toSafeSlug('Free Fire India: Best HUD 2026!'), 'free-fire-india-best-hud-2026');
  assert.equal(toSafeSlug('  Gangstar   Mirage City  '), 'gangstar-mirage-city');
});

test('isSafeHttpUrl blocks javascript and data schemes', () => {
  assert.equal(isSafeHttpUrl('https://youtube.com/@nurplayz'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeHttpUrl(''), false);
});

test('estimateReadingTimeMinutes computes accurate minimum 1-minute reading time', () => {
  assert.equal(estimateReadingTimeMinutes('Short guide'), 1);
  assert.equal(estimateReadingTimeMinutes(Array(420).fill('word').join(' ')), 3);
});

test('formatInr uses Indian currency formatting', () => {
  assert.equal(formatInr(2499), '₹2,499');
  assert.equal(formatInr(100000), '₹1,00,000');
});

test('game hub filtering strictly isolates Free Fire India from Gangstar Mirage City', () => {
  const articles = [
    { id: '1', gameSlug: 'free-fire-india', published: true } as Article,
    { id: '2', gameSlug: 'gangstar-mirage-city', published: true } as Article,
    { id: '3', gameSlug: 'free-fire-india', published: false } as Article,
  ];
  const tournaments = [
    { id: 't1', gameSlug: 'free-fire-india' } as Tournament,
    { id: 't2', gameSlug: 'gangstar-mirage-city' } as Tournament,
  ];

  assert.deepEqual(
    filterArticlesByGame(articles, 'free-fire-india').map((a) => a.id),
    ['1']
  );
  assert.deepEqual(
    filterArticlesByGame(articles, 'gangstar-mirage-city').map((a) => a.id),
    ['2']
  );
  assert.deepEqual(
    filterTournamentsByGame(tournaments, 'gangstar-mirage-city').map((t) => t.id),
    ['t2']
  );
});

test('validateTournamentRegistration enforces team name for Squad and capacity caps', () => {
  assert.equal(
    validateTournamentRegistration({
      playerName: 'NurGamer',
      gamerId: 'FF-9981234',
      teamName: '',
      format: 'Squad',
      registeredCount: 10,
      maxParticipants: 48,
      status: 'upcoming',
    }).valid,
    false
  );

  assert.equal(
    validateTournamentRegistration({
      playerName: 'NurGamer',
      gamerId: 'FF-9981234',
      teamName: 'Team Mirage',
      format: 'Squad',
      registeredCount: 48,
      maxParticipants: 48,
      status: 'upcoming',
    }).valid,
    false
  );

  assert.equal(
    validateTournamentRegistration({
      playerName: 'NurGamer',
      gamerId: 'FF-9981234',
      teamName: 'Team Mirage',
      format: 'Squad',
      registeredCount: 12,
      maxParticipants: 48,
      status: 'upcoming',
    }).valid,
    true
  );
});

test('calculateCartSummary applies free shipping above ₹1,499', () => {
  const product = { id: 'p1', priceInr: 799 } as StoreProduct;
  const oneItem = calculateCartSummary([{ product, quantity: 1 }]);
  assert.equal(oneItem.subtotalInr, 799);
  assert.equal(oneItem.shippingInr, 99);
  assert.equal(oneItem.grandTotalInr, 898);

  const twoItems = calculateCartSummary([{ product, quantity: 2 }]);
  assert.equal(twoItems.subtotalInr, 1598);
  assert.equal(twoItems.shippingInr, 0);
  assert.equal(twoItems.grandTotalInr, 1598);
});

test('canRenderAdSenseSlot strictly blocks ads until approved and blocks restricted pages', () => {
  const unapproved: AdSenseConfig = {
    publisherId: 'ca-pub-1234567890123456',
    approvedAndEnabled: false,
    verificationMetaAdded: false,
    adsTxtConfigured: false,
    slots: {
      homepageBanner: { enabled: true, slotId: '1234567890' },
      articleInContent: { enabled: true, slotId: '1234567891' },
      guideTop: { enabled: true, slotId: '1234567892' },
      desktopSidebar: { enabled: true, slotId: '1234567893' },
    },
  };
  assert.equal(
    canRenderAdSenseSlot({
      route: '/news',
      slotKey: 'articleInContent',
      config: unapproved,
      hasSubstantialContent: true,
    }),
    false
  );

  const approved = { ...unapproved, approvedAndEnabled: true };
  assert.equal(
    canRenderAdSenseSlot({
      route: '/login',
      slotKey: 'homepageBanner',
      config: approved,
      hasSubstantialContent: true,
    }),
    false
  );
  assert.equal(
    canRenderAdSenseSlot({
      route: '/news',
      slotKey: 'articleInContent',
      config: approved,
      hasSubstantialContent: true,
    }),
    true
  );
});

test('evaluateAdSenseReadiness accurately reports unconfigured checklist items', () => {
  const checks = evaluateAdSenseReadiness({
    originalPublishedArticlesCount: 2,
    legalPagesCount: 11,
    adsenseConfig: {
      publisherId: '',
      approvedAndEnabled: false,
      verificationMetaAdded: false,
      adsTxtConfigured: false,
      slots: {
        homepageBanner: { enabled: false, slotId: '' },
        articleInContent: { enabled: false, slotId: '' },
        guideTop: { enabled: false, slotId: '' },
        desktopSidebar: { enabled: false, slotId: '' },
      },
    },
    httpsActive: false,
    contactConfigured: true,
  });
  const contentCheck = checks.find((c) => c.id === 'original-content');
  assert.equal(contentCheck?.passed, false);
  const legalCheck = checks.find((c) => c.id === 'legal-pages');
  assert.equal(legalCheck?.passed, true);
});

test('validateDonationAmount enforces ₹20 minimum', () => {
  assert.equal(validateDonationAmount(10).valid, false);
  assert.equal(validateDonationAmount(20).valid, true);
  assert.equal(validateDonationAmount(500).valid, true);
});

test('extractYouTubeVideoId extracts IDs from watch, live, shorts, and youtu.be URLs', async () => {
  const { extractYouTubeVideoId } = await import('./nurPlayzLogic');
  assert.equal(extractYouTubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeVideoId('https://www.youtube.com/live/abcDEF12345'), 'abcDEF12345');
  assert.equal(extractYouTubeVideoId('https://youtu.be/xyz_123-789'), 'xyz_123-789');
  assert.equal(extractYouTubeVideoId('https://www.youtube.com/@NurPlayZx'), null);
  assert.equal(extractYouTubeVideoId('javascript:alert(1)'), null);
});

test('resolveOfficialStreamEmbed enforces official hosts, muted non-autoplay, and Instagram external fallback', async () => {
  const { resolveOfficialStreamEmbed } = await import('./nurPlayzLogic');

  const yt = resolveOfficialStreamEmbed('youtube', 'https://www.youtube.com/live/abcDEF12345');
  assert.equal(yt.canEmbed, true);
  assert.equal(yt.embedUrl, 'https://www.youtube-nocookie.com/embed/abcDEF12345?autoplay=0&mute=1&rel=0');

  const kick = resolveOfficialStreamEmbed('kick', 'https://kick.com/nurplayzx');
  assert.equal(kick.canEmbed, true);
  assert.equal(kick.embedUrl, 'https://player.kick.com/nurplayzx?autoplay=false&muted=true');

  const fb = resolveOfficialStreamEmbed('facebook', 'https://www.facebook.com/NurPlayZx/videos/1234567890');
  assert.equal(fb.canEmbed, true);
  assert.ok(fb.embedUrl?.startsWith('https://www.facebook.com/plugins/video.php?'));
  assert.ok(fb.embedUrl?.includes('autoplay=false&mute=true'));

  const ig = resolveOfficialStreamEmbed('instagram', 'https://www.instagram.com/nurplayzx');
  assert.equal(ig.canEmbed, false);
  assert.equal(ig.embedUrl, null);

  const evilKick = resolveOfficialStreamEmbed('kick', 'https://evil.example.com/nurplayzx');
  assert.equal(evilKick.canEmbed, false);
});

test('validateLiveStreamInput rejects short titles and unsafe URLs', async () => {
  const { validateLiveStreamInput } = await import('./nurPlayzLogic');
  assert.equal(
    validateLiveStreamInput({ platform: 'youtube', title: 'Hi', streamUrl: 'https://www.youtube.com/@NurPlayZx' }).valid,
    false
  );
  assert.equal(
    validateLiveStreamInput({ platform: 'kick', title: 'Valid Stream Title', streamUrl: 'javascript:alert(1)' }).valid,
    false
  );
  assert.equal(
    validateLiveStreamInput({ platform: 'kick', title: 'Valid Stream Title', streamUrl: 'https://kick.com/nurplayzx' }).valid,
    true
  );
});

test('selectPrimaryLiveStream prioritizes live over upcoming without inventing live status', async () => {
  const { selectPrimaryLiveStream } = await import('./nurPlayzLogic');
  const offlineOnly = selectPrimaryLiveStream([
    { id: '1', status: 'upcoming', featured: false },
    { id: '2', status: 'upcoming', featured: true },
  ]);
  assert.equal(offlineOnly.activeLive, null);
  assert.equal(offlineOnly.primaryStream?.id, '2');

  const withLive = selectPrimaryLiveStream([
    { id: '1', status: 'upcoming', featured: true },
    { id: '3', status: 'live', featured: false },
  ]);
  assert.equal(withLive.activeLive?.id, '3');
  assert.equal(withLive.primaryStream?.id, '3');
});
