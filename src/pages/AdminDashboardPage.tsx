import React, { useState } from 'react';
import {
  CheckCircle2,
  CircleAlert,
  FileText,
  Gamepad2,
  Globe,
  LayoutDashboard,
  PlaySquare,
  Plus,
  Radio,
  RefreshCw,
  Shield,
  ShoppingBag,
  Star,
  Trash2,
  Trophy,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../lib/firebase';
import {
  FF_INDIA_ART_URL,
  FF_MAX_ART_URL,
  GANGSTAR_ART_URL,
  HERO_ARENA_URL,
  STORE_HEADSET_URL,
} from '../data/seedData';
import type {
  ArticleCategory,
  LivePlatform,
  LiveStreamItem,
  LiveStreamStatus,
  StoreProduct,
  TournamentFormat,
} from '../types/nurplayz';
import { LIVE_PLATFORM_META } from '../components/SocialIcons';
import { evaluateAdSenseReadiness, formatInr, toSafeSlug } from '../utils/nurPlayzLogic';

type AdminTab =
  | 'overview'
  | 'live'
  | 'games'
  | 'articles'
  | 'tournaments'
  | 'store'
  | 'youtube'
  | 'adsense'
  | 'settings';

export function AdminDashboardPage() {
  const {
    user,
    isAdmin,
    signInWithGoogle,
    games,
    articles,
    tournaments,
    registrations,
    posts,
    products,
    orders,
    donations,
    legalPages,
    adsenseConfig,
    socialLinks,
    integrations,
    youtubeState,
    liveStreams,
    liveAutoStatus,
    liveLoading,
    addGameHub,
    saveArticle,
    deleteArticle,
    addTournament,
    updateRegistrationStatus,
    addStoreProduct,
    saveSocialLinks,
    saveAdSenseConfig,
    updateLegalPage,
    triggerYouTubeSync,
    saveLiveStream,
    updateLiveStreamStatus,
    featureLiveStream,
    deleteLiveStream,
    refreshLiveAutoStatus,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Game Hub form state
  const [newGameName, setNewGameName] = useState('');
  const [newGameGenre, setNewGameGenre] = useState('Action · Battle Royale');
  const [newGameDesc, setNewGameDesc] = useState('');
  const [newGameDownload, setNewGameDownload] = useState('https://play.google.com/store');

  // Article CMS state
  const [artTitle, setArtTitle] = useState('');
  const [artCategory, setArtCategory] = useState<ArticleCategory>('Gaming Guides');
  const [artGameSlug, setArtGameSlug] = useState(games[0]?.slug || 'free-fire-india');
  const [artExcerpt, setArtExcerpt] = useState('');
  const [artContent, setArtContent] = useState('');
  const [artTags, setArtTags] = useState('Free Fire India, Guide');

  // Tournament form state
  const [tTitle, setTTitle] = useState('');
  const [tGameSlug, setTGameSlug] = useState(games[0]?.slug || 'free-fire-india');
  const [tFormat, setTFormat] = useState<TournamentFormat>('Squad');
  const [tEntryFee, setTEntryFee] = useState(0);
  const [tPrizePool, setTPrizePool] = useState('Community Trophy');
  const [tMaxPlayers, setTMaxPlayers] = useState(48);
  const [tStartDate, setTStartDate] = useState('2026-12-28 19:00 IST');

  // Store Product form state
  const [pName, setPName] = useState('');
  const [pCategory, setPCategory] = useState<StoreProduct['category']>('Gaming Accessories');
  const [pPrice, setPPrice] = useState(999);
  const [pStock, setPStock] = useState(25);
  const [pDesc, setPDesc] = useState('');

  // YouTube sync state
  const [ytChannelInput, setYtChannelInput] = useState(youtubeState.channelId || '');
  const [ytSyncing, setYtSyncing] = useState(false);

  // AdSense state
  const [adDraft, setAdDraft] = useState(adsenseConfig);

  // Social & Legal state
  const [socialDraft, setSocialDraft] = useState(socialLinks);
  const [editingLegalSlug, setEditingLegalSlug] = useState(legalPages[0]?.slug || 'privacy-policy');
  const activeLegal = legalPages.find((l) => l.slug === editingLegalSlug) || legalPages[0];
  const [legalSummaryDraft, setLegalSummaryDraft] = useState(activeLegal?.summary || '');
  const [legalBodyDraft, setLegalBodyDraft] = useState(activeLegal?.sections[0]?.body || '');

  // Live Stream Manager state (Android mobile-friendly)
  const [editingStreamId, setEditingStreamId] = useState<string | null>(null);
  const [lsPlatform, setLsPlatform] = useState<LivePlatform>('youtube');
  const [lsTitle, setLsTitle] = useState('');
  const [lsStreamUrl, setLsStreamUrl] = useState(socialLinks.youtube || 'https://www.youtube.com/@NurPlayZx/live');
  const [lsEmbedUrl, setLsEmbedUrl] = useState('');
  const [lsThumbnailUrl, setLsThumbnailUrl] = useState(HERO_ARENA_URL);
  const [lsDescription, setLsDescription] = useState('');
  const [lsStatus, setLsStatus] = useState<LiveStreamStatus>('upcoming');
  const [lsScheduledAt, setLsScheduledAt] = useState('Saturday · 19:30 IST');
  const [lsAnnouncement, setLsAnnouncement] = useState('');
  const [lsGameLabel, setLsGameLabel] = useState('Free Fire India');
  const [lsFeatured, setLsFeatured] = useState(false);

  const resetStreamForm = (platform: LivePlatform = 'youtube') => {
    setEditingStreamId(null);
    setLsPlatform(platform);
    setLsTitle('');
    setLsStreamUrl(
      platform === 'youtube'
        ? socialLinks.youtube
        : platform === 'facebook'
        ? socialLinks.facebook
        : platform === 'kick'
        ? socialLinks.kick
        : socialLinks.instagram
    );
    setLsEmbedUrl(platform === 'kick' ? 'https://player.kick.com/nurplayzx?autoplay=false&muted=true' : '');
    setLsThumbnailUrl(HERO_ARENA_URL);
    setLsDescription('');
    setLsStatus('upcoming');
    setLsScheduledAt('');
    setLsAnnouncement('');
    setLsGameLabel('Free Fire India');
    setLsFeatured(false);
  };

  const loadStreamIntoForm = (stream: LiveStreamItem) => {
    setEditingStreamId(stream.id);
    setLsPlatform(stream.platform);
    setLsTitle(stream.title);
    setLsStreamUrl(stream.streamUrl);
    setLsEmbedUrl(stream.embedUrl || '');
    setLsThumbnailUrl(stream.thumbnailUrl || HERO_ARENA_URL);
    setLsDescription(stream.description || '');
    setLsStatus(stream.status);
    setLsScheduledAt(stream.scheduledAt || '');
    setLsAnnouncement(stream.announcement || '');
    setLsGameLabel(stream.gameLabel || '');
    setLsFeatured(stream.featured);
  };

  const originalNonSampleCount = articles.filter((a) => a.published && !a.isSample).length;
  const readinessItems = evaluateAdSenseReadiness({
    originalPublishedArticlesCount: originalNonSampleCount,
    legalPagesCount: legalPages.length,
    adsenseConfig: adDraft,
    httpsActive: integrations.httpsActive,
    contactConfigured: Boolean(socialDraft.contactEmail.includes('@')),
  });

  // Role-Based Access Gate
  if (!user || !isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-7 space-y-5 text-center">
          <div className="w-12 h-12 rounded-2xl bg-violet-600/20 text-violet-300 flex items-center justify-center mx-auto">
            <Shield className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-display font-bold text-white">
            Admin Dashboard · Role-Protected
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Only verified Nur PlayZ administrators (
            <code className="text-slate-200">{BOOTSTRAPPED_ADMIN_EMAIL}</code> or UIDs listed in{' '}
            <code>/admins</code>) can access site management, AdSense settings, and moderation.
          </p>
          {!user ? (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
            >
              Sign In with Admin Google Account
            </button>
          ) : (
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3.5 text-xs text-rose-200">
              Signed in as <strong>{user.email}</strong>, which does not currently hold administrator
              privileges.
            </div>
          )}
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'live', label: 'Live Streams', icon: Radio },
    { id: 'games', label: 'Games', icon: Gamepad2 },
    { id: 'articles', label: 'Articles CMS', icon: FileText },
    { id: 'tournaments', label: 'Tournaments', icon: Trophy },
    { id: 'store', label: 'Store & Orders', icon: ShoppingBag },
    { id: 'youtube', label: 'YouTube Sync', icon: PlaySquare },
    { id: 'adsense', label: 'AdSense', icon: Shield },
    { id: 'settings', label: 'Social, Legal & SEO', icon: Globe },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-xs text-violet-300 font-medium">
            Nur PlayZ Admin Control · Mobile-Ready
          </div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-white">
            Site Management Dashboard
          </h1>
        </div>
        <div className="text-xs text-slate-400">
          Verified Admin: <strong className="text-slate-200">{user.email}</strong>
        </div>
      </div>

      {/* Horizontal Touch-Friendly Tab Bar (Works smoothly on Android phones) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors min-h-[40px] ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#0D1426] border border-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Game Hubs', value: games.length },
              { label: 'Published Articles', value: articles.filter((a) => a.published).length },
              { label: 'Tournaments', value: tournaments.length },
              { label: 'Registrations', value: registrations.length },
              { label: 'Community Posts', value: posts.length },
              { label: 'Store Products', value: products.length },
              { label: 'Recorded Orders', value: orders.length },
              { label: 'Verified Donations', value: donations.length },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl bg-[#0B1020] border border-slate-800 p-4"
              >
                <div className="text-xs text-slate-400">{stat.label}</div>
                <div className="text-2xl font-display font-bold text-white tabular-nums mt-1">
                  {stat.value}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 space-y-4">
            <h2 className="text-base font-display font-bold text-white">
              Server Integration Readiness
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              {[
                { name: 'YouTube Data API v3', ok: integrations.youtubeConfigured },
                { name: 'Razorpay Verification', ok: integrations.razorpayConfigured },
                { name: 'AdSense ads.txt', ok: integrations.adsenseConfigured },
              ].map((item) => (
                <div
                  key={item.name}
                  className="rounded-xl bg-[#0F1629] border border-slate-800 p-4 flex items-center justify-between"
                >
                  <span className="text-slate-200 font-medium">{item.name}</span>
                  <span className={item.ok ? 'text-emerald-400 font-semibold' : 'text-amber-300'}>
                    {item.ok ? 'Configured' : 'Setup Needed'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 1B: LIVE STREAM MANAGER (MOBILE-FIRST ANDROID READY) */}
      {activeTab === 'live' && (
        <div className="space-y-6">
          {/* Official Live Auto-Check Strip */}
          <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-display font-bold text-white">
                <Radio className="w-4 h-4 text-red-400" />
                <span>Multi-Platform Live Automation &amp; Manual Controls</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {liveAutoStatus.youtube.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => refreshLiveAutoStatus(true)}
              disabled={liveLoading}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold shrink-0 min-h-[42px]"
            >
              <RefreshCw className={`w-4 h-4 ${liveLoading ? 'animate-spin' : ''}`} />
              <span>{liveLoading ? 'Checking...' : 'Check YouTube Live API'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Stream Editor Form */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await saveLiveStream({
                  id: editingStreamId || undefined,
                  platform: lsPlatform,
                  title: lsTitle,
                  description: lsDescription,
                  streamUrl: lsStreamUrl,
                  embedUrl: lsEmbedUrl,
                  thumbnailUrl: lsThumbnailUrl,
                  status: lsStatus,
                  scheduledAt: lsScheduledAt,
                  announcement: lsAnnouncement,
                  featured: lsFeatured,
                  gameLabel: lsGameLabel,
                });
                resetStreamForm(lsPlatform);
              }}
              className="lg:col-span-5 rounded-2xl bg-[#0B1020] border border-slate-800 p-5 space-y-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-display font-bold text-white">
                  {editingStreamId ? 'Edit Live Stream' : 'Add / Schedule Live Stream'}
                </h2>
                {editingStreamId && (
                  <button
                    type="button"
                    onClick={() => resetStreamForm('youtube')}
                    className="text-xs text-slate-400 hover:text-white"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              {/* Platform Picker Buttons (Large touch targets for Android) */}
              <div className="space-y-1.5">
                <div className="text-xs text-slate-400">Platform</div>
                <div className="grid grid-cols-2 gap-2">
                  {(['youtube', 'facebook', 'kick', 'instagram'] as const).map((plat) => (
                    <button
                      key={plat}
                      type="button"
                      onClick={() => {
                        setLsPlatform(plat);
                        if (!editingStreamId) {
                          setLsStreamUrl(
                            plat === 'youtube'
                              ? socialLinks.youtube
                              : plat === 'facebook'
                              ? socialLinks.facebook
                              : plat === 'kick'
                              ? socialLinks.kick
                              : socialLinks.instagram
                          );
                          setLsEmbedUrl(
                            plat === 'kick'
                              ? 'https://player.kick.com/nurplayzx?autoplay=false&muted=true'
                              : ''
                          );
                        }
                      }}
                      className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-colors min-h-[42px] ${
                        lsPlatform === plat
                          ? 'bg-blue-600/20 border-blue-500 text-white'
                          : 'bg-[#11182C] border-slate-800 text-slate-300'
                      }`}
                    >
                      {LIVE_PLATFORM_META[plat].label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="ls-title" className="block text-xs text-slate-400 mb-1">
                  Stream Title
                </label>
                <input
                  id="ls-title"
                  type="text"
                  required
                  value={lsTitle}
                  onChange={(e) => setLsTitle(e.target.value)}
                  placeholder="Free Fire India Weekend Custom Room Live"
                  className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
              </div>

              <div>
                <label htmlFor="ls-url" className="block text-xs text-slate-400 mb-1">
                  Official Live Stream URL
                </label>
                <input
                  id="ls-url"
                  type="url"
                  required
                  value={lsStreamUrl}
                  onChange={(e) => setLsStreamUrl(e.target.value)}
                  placeholder="https://www.youtube.com/live/..."
                  className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono"
                />
              </div>

              <div>
                <label htmlFor="ls-embed" className="block text-xs text-slate-400 mb-1">
                  Official Embed URL (Optional · YouTube / Facebook / Kick)
                </label>
                <input
                  id="ls-embed"
                  type="url"
                  value={lsEmbedUrl}
                  onChange={(e) => setLsEmbedUrl(e.target.value)}
                  disabled={lsPlatform === 'instagram'}
                  placeholder={
                    lsPlatform === 'instagram'
                      ? 'Instagram Live opens directly on Instagram (no iframe embed)'
                      : 'Auto-generated from Stream URL if left blank'
                  }
                  className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono disabled:opacity-50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ls-status" className="block text-xs text-slate-400 mb-1">
                    Stream Status
                  </label>
                  <select
                    id="ls-status"
                    value={lsStatus}
                    onChange={(e) => setLsStatus(e.target.value as LiveStreamStatus)}
                    className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white min-h-[42px]"
                  >
                    <option value="live">LIVE NOW (Verified Manual)</option>
                    <option value="upcoming">Upcoming Schedule</option>
                    <option value="offline">Offline</option>
                    <option value="ended">Recent / Ended</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="ls-schedule" className="block text-xs text-slate-400 mb-1">
                    Schedule / Time Label
                  </label>
                  <input
                    id="ls-schedule"
                    type="text"
                    value={lsScheduledAt}
                    onChange={(e) => setLsScheduledAt(e.target.value)}
                    placeholder="Saturday · 19:30 IST"
                    className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white min-h-[42px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ls-game" className="block text-xs text-slate-400 mb-1">
                    Game Label
                  </label>
                  <input
                    id="ls-game"
                    type="text"
                    value={lsGameLabel}
                    onChange={(e) => setLsGameLabel(e.target.value)}
                    placeholder="Free Fire India"
                    className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label htmlFor="ls-thumb-preset" className="block text-xs text-slate-400 mb-1">
                    Thumbnail Preset
                  </label>
                  <select
                    id="ls-thumb-preset"
                    value={lsThumbnailUrl}
                    onChange={(e) => setLsThumbnailUrl(e.target.value)}
                    className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    <option value={HERO_ARENA_URL}>Nur PlayZ Arena Banner</option>
                    <option value={FF_INDIA_ART_URL}>Free Fire India Art</option>
                    <option value={FF_MAX_ART_URL}>Free Fire MAX Art</option>
                    <option value={GANGSTAR_ART_URL}>Gangstar Mirage City Art</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="ls-thumb-custom" className="block text-xs text-slate-400 mb-1">
                  Or Custom Thumbnail Image URL
                </label>
                <input
                  id="ls-thumb-custom"
                  type="text"
                  value={lsThumbnailUrl}
                  onChange={(e) => setLsThumbnailUrl(e.target.value)}
                  className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
                />
              </div>

              <div>
                <label htmlFor="ls-desc" className="block text-xs text-slate-400 mb-1">
                  Stream Description
                </label>
                <textarea
                  id="ls-desc"
                  rows={2}
                  value={lsDescription}
                  onChange={(e) => setLsDescription(e.target.value)}
                  placeholder="Describe the live match, custom room rules, or viewer activity..."
                  className="w-full bg-[#11182C] border border-slate-800 rounded-xl p-3 text-xs text-white"
                />
              </div>

              <div>
                <label htmlFor="ls-announce" className="block text-xs text-slate-400 mb-1">
                  Stream Announcement (Optional)
                </label>
                <input
                  id="ls-announce"
                  type="text"
                  value={lsAnnouncement}
                  onChange={(e) => setLsAnnouncement(e.target.value)}
                  placeholder="Room ID drops in Discord 15 mins before stream"
                  className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={lsFeatured}
                  onChange={(e) => setLsFeatured(e.target.checked)}
                />
                <span>Feature this stream on the Nur PlayZ Homepage</span>
              </label>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold min-h-[44px]"
              >
                {editingStreamId ? 'Update Stream' : 'Save Stream to Live Hub'}
              </button>
            </form>

            {/* Managed Streams List with One-Tap Live/Offline/Feature/Remove */}
            <div className="lg:col-span-7 space-y-3">
              <div className="text-sm font-display font-bold text-white">
                Managed Streams ({liveStreams.length})
              </div>
              {liveStreams.map((stream) => (
                <div
                  key={stream.id}
                  className="rounded-2xl bg-[#0B1020] border border-slate-800 p-4 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className={`font-semibold ${LIVE_PLATFORM_META[stream.platform].accentClass}`}>
                          {LIVE_PLATFORM_META[stream.platform].label}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded font-semibold uppercase text-[10px] ${
                            stream.status === 'live'
                              ? 'bg-red-500/20 text-red-300'
                              : stream.status === 'upcoming'
                              ? 'bg-blue-500/20 text-blue-300'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {stream.status}
                        </span>
                        {stream.featured && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-semibold">
                            <Star className="w-3 h-3" />
                            Homepage Featured
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-display font-bold text-white">{stream.title}</div>
                      <div className="text-[11px] text-slate-400 font-mono break-all">
                        {stream.streamUrl}
                      </div>
                      {stream.scheduledAt && (
                        <div className="text-xs text-slate-400">{stream.scheduledAt}</div>
                      )}
                    </div>
                  </div>

                  {/* Android Touch-Friendly Action Row */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
                    {stream.status !== 'live' ? (
                      <button
                        type="button"
                        onClick={() => updateLiveStreamStatus(stream.id, 'live')}
                        className="px-3 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold min-h-[38px]"
                      >
                        Set Live
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => updateLiveStreamStatus(stream.id, 'offline')}
                        className="px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold min-h-[38px]"
                      >
                        Set Offline
                      </button>
                    )}

                    {!stream.featured && (
                      <button
                        type="button"
                        onClick={() => featureLiveStream(stream.id)}
                        className="px-3 py-2 rounded-xl bg-[#111932] hover:bg-amber-600/30 border border-slate-700 text-amber-200 text-xs font-semibold min-h-[38px]"
                      >
                        Feature on Home
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => loadStreamIntoForm(stream)}
                      className="px-3 py-2 rounded-xl bg-[#111932] hover:bg-[#1A264A] border border-slate-700 text-slate-200 text-xs font-semibold min-h-[38px]"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteLiveStream(stream.id)}
                      aria-label={`Remove ${stream.title}`}
                      className="px-3 py-2 rounded-xl bg-rose-950/70 hover:bg-rose-900 border border-rose-500/30 text-rose-200 text-xs font-semibold inline-flex items-center gap-1 min-h-[38px]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: GAMES MANAGER */}
      {activeTab === 'games' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newGameName.trim() || !newGameDesc.trim()) return;
              await addGameHub({
                slug: toSafeSlug(newGameName),
                name: newGameName.trim(),
                tagline: newGameDesc.trim().slice(0, 140),
                genre: newGameGenre.trim(),
                platform: 'Android & iOS',
                description: newGameDesc.trim(),
                bannerUrl: HERO_ARENA_URL,
                officialDownloadUrl: newGameDownload.trim(),
                officialDownloadLabel: 'Official Store Link',
                publisherNote:
                  'Nur PlayZ is an independent fan community and is not affiliated with this game’s publisher.',
                featured: true,
                tips: ['Keep device thermals cool and practice HUD consistency in training modes.'],
                reviewScore: 'Community Game Hub',
                reviewSummary: newGameDesc.trim(),
              });
              setNewGameName('');
              setNewGameDesc('');
            }}
            className="lg:col-span-5 rounded-2xl bg-[#0B1020] border border-slate-800 p-5 space-y-4"
          >
            <h2 className="text-base font-display font-bold text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-blue-400" />
              <span>Add New Game Hub</span>
            </h2>
            <div>
              <label htmlFor="admin-game-name" className="block text-xs text-slate-400 mb-1">
                Game Name
              </label>
              <input
                id="admin-game-name"
                type="text"
                required
                value={newGameName}
                onChange={(e) => setNewGameName(e.target.value)}
                placeholder="e.g. BGMI or Call of Duty Mobile"
                className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label htmlFor="admin-game-genre" className="block text-xs text-slate-400 mb-1">
                Genre
              </label>
              <input
                id="admin-game-genre"
                type="text"
                required
                value={newGameGenre}
                onChange={(e) => setNewGameGenre(e.target.value)}
                className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label htmlFor="admin-game-desc" className="block text-xs text-slate-400 mb-1">
                Introduction &amp; Scope
              </label>
              <textarea
                id="admin-game-desc"
                rows={3}
                required
                value={newGameDesc}
                onChange={(e) => setNewGameDesc(e.target.value)}
                className="w-full bg-[#11182C] border border-slate-800 rounded-xl p-3 text-sm text-white"
              />
            </div>
            <div>
              <label htmlFor="admin-game-dl" className="block text-xs text-slate-400 mb-1">
                Official Store Download URL
              </label>
              <input
                id="admin-game-dl"
                type="url"
                value={newGameDownload}
                onChange={(e) => setNewGameDownload(e.target.value)}
                className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
            >
              Publish Game Hub
            </button>
          </form>

          <div className="lg:col-span-7 rounded-2xl bg-[#0B1020] border border-slate-800 p-5 space-y-3">
            <h2 className="text-base font-display font-bold text-white">Active Game Hubs ({games.length})</h2>
            <div className="divide-y divide-slate-800/80">
              {games.map((g) => (
                <div key={g.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold text-white">{g.name}</div>
                    <div className="text-xs text-slate-400 font-mono">/games/{g.slug}</div>
                  </div>
                  <span className="text-xs text-slate-400">{g.genre}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ARTICLES CMS EDITOR */}
      {activeTab === 'articles' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (artTitle.trim().length < 5 || artContent.trim().length < 20) return;
              await saveArticle({
                slug: toSafeSlug(artTitle),
                title: artTitle.trim(),
                excerpt: artExcerpt.trim() || artContent.trim().slice(0, 160),
                content: artContent.trim(),
                category: artCategory,
                gameSlug: artGameSlug,
                tags: artTags
                  .split(',')
                  .map((t) => t.trim())
                  .filter(Boolean),
                featuredImage: HERO_ARENA_URL,
                authorName: user.displayName || 'Nur PlayZ Editor',
                authorRole: 'Administrator',
                published: true,
              });
              setArtTitle('');
              setArtExcerpt('');
              setArtContent('');
            }}
            className="lg:col-span-7 rounded-2xl bg-[#0B1020] border border-slate-800 p-5 space-y-4"
          >
            <h2 className="text-base font-display font-bold text-white">
              Original Article Editor (Markdown Supported)
            </h2>
            <div>
              <label htmlFor="cms-title" className="block text-xs text-slate-400 mb-1">
                Article Headline
              </label>
              <input
                id="cms-title"
                type="text"
                required
                minLength={5}
                value={artTitle}
                onChange={(e) => setArtTitle(e.target.value)}
                placeholder="Write an original, helpful headline..."
                className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="cms-cat" className="block text-xs text-slate-400 mb-1">
                  Category
                </label>
                <select
                  id="cms-cat"
                  value={artCategory}
                  onChange={(e) => setArtCategory(e.target.value as ArticleCategory)}
                  className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {[
                    'Free Fire News',
                    'Gangstar Mirage City News',
                    'Gaming Updates',
                    'New Game Releases',
                    'Gaming Technology',
                    'Game Reviews',
                    'Tips and Tricks',
                    'Esports',
                    'Gaming Guides',
                    'Announcements',
                  ].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="cms-game" className="block text-xs text-slate-400 mb-1">
                  Game Hub Association
                </label>
                <select
                  id="cms-game"
                  value={artGameSlug}
                  onChange={(e) => setArtGameSlug(e.target.value)}
                  className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {games.map((g) => (
                    <option key={g.slug} value={g.slug}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="cms-excerpt" className="block text-xs text-slate-400 mb-1">
                SEO Summary / Excerpt
              </label>
              <input
                id="cms-excerpt"
                type="text"
                value={artExcerpt}
                onChange={(e) => setArtExcerpt(e.target.value)}
                placeholder="Concise 1-2 sentence summary for search engines..."
                className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label htmlFor="cms-content" className="block text-xs text-slate-400 mb-1">
                Long-Form Article Body (Headings ##, Tables |, Lists -)
              </label>
              <textarea
                id="cms-content"
                rows={8}
                required
                minLength={20}
                value={artContent}
                onChange={(e) => setArtContent(e.target.value)}
                placeholder="Write original analysis, tips, and structured tables..."
                className="w-full bg-[#11182C] border border-slate-800 rounded-xl p-3.5 text-sm text-white font-mono"
              />
            </div>
            <div>
              <label htmlFor="cms-tags" className="block text-xs text-slate-400 mb-1">
                Tags (comma-separated)
              </label>
              <input
                id="cms-tags"
                type="text"
                value={artTags}
                onChange={(e) => setArtTags(e.target.value)}
                className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
            >
              Publish Original Article
            </button>
          </form>

          <div className="lg:col-span-5 rounded-2xl bg-[#0B1020] border border-slate-800 p-5 space-y-3">
            <h2 className="text-base font-display font-bold text-white">
              Published Articles ({articles.length})
            </h2>
            <div className="divide-y divide-slate-800/80 max-h-[540px] overflow-y-auto">
              {articles.map((a) => (
                <div key={a.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white line-clamp-2">{a.title}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {a.category} · {a.isSample ? 'Sample' : 'Original'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteArticle(a.id)}
                    aria-label={`Delete ${a.title}`}
                    className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: TOURNAMENTS & REGISTRATION APPROVALS */}
      {activeTab === 'tournaments' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!tTitle.trim()) return;
              await addTournament({
                gameSlug: tGameSlug,
                title: tTitle.trim(),
                description: `Official Nur PlayZ ${tFormat} community tournament.`,
                bannerUrl: HERO_ARENA_URL,
                format: tFormat,
                entryFeeInr: Number(tEntryFee) || 0,
                prizePool: tPrizePool.trim(),
                maxParticipants: Number(tMaxPlayers) || 48,
                startDate: tStartDate.trim(),
                status: 'upcoming',
                rules: [
                  'Mobile devices only; no third-party scripts or emulators.',
                  'Approved teams receive Room ID & Password 15 minutes before start.',
                ],
                schedule: [{ round: 'Main Match', time: tStartDate.trim(), mapOrMode: tFormat }],
                announcement: 'Registrations open now.',
              });
              setTTitle('');
            }}
            className="lg:col-span-5 rounded-2xl bg-[#0B1020] border border-slate-800 p-5 space-y-3"
          >
            <h2 className="text-base font-display font-bold text-white">Create Tournament</h2>
            <input
              type="text"
              required
              value={tTitle}
              onChange={(e) => setTTitle(e.target.value)}
              placeholder="Tournament Title"
              className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={tGameSlug}
                onChange={(e) => setTGameSlug(e.target.value)}
                className="bg-[#11182C] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              >
                {games.map((g) => (
                  <option key={g.slug} value={g.slug}>
                    {g.name}
                  </option>
                ))}
              </select>
              <select
                value={tFormat}
                onChange={(e) => setTFormat(e.target.value as TournamentFormat)}
                className="bg-[#11182C] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="Solo">Solo</option>
                <option value="Duo">Duo</option>
                <option value="Squad">Squad</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                min={0}
                value={tEntryFee}
                onChange={(e) => setTEntryFee(Number(e.target.value))}
                placeholder="Entry Fee ₹ (0 = Free)"
                className="bg-[#11182C] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="number"
                min={2}
                value={tMaxPlayers}
                onChange={(e) => setTMaxPlayers(Number(e.target.value))}
                placeholder="Max Slots"
                className="bg-[#11182C] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <input
              type="text"
              value={tPrizePool}
              onChange={(e) => setTPrizePool(e.target.value)}
              placeholder="Reward / Trophy"
              className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={tStartDate}
              onChange={(e) => setTStartDate(e.target.value)}
              placeholder="Start Date & Time (IST)"
              className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
            >
              Publish Tournament
            </button>
          </form>

          <div className="lg:col-span-7 rounded-2xl bg-[#0B1020] border border-slate-800 p-5 space-y-4">
            <h2 className="text-base font-display font-bold text-white">
              Player Registrations ({registrations.length})
            </h2>
            {registrations.length === 0 ? (
              <p className="text-xs text-slate-400">No tournament registrations submitted yet.</p>
            ) : (
              <div className="space-y-3">
                {registrations.map((reg) => (
                  <div
                    key={reg.id}
                    className="rounded-xl bg-[#0F172D] border border-slate-800 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="text-xs">
                      <div className="font-semibold text-white">
                        {reg.playerName} · <span className="font-mono">{reg.gamerId}</span>
                      </div>
                      <div className="text-slate-400">
                        {reg.teamName || 'Solo'} · {reg.gameSlug} · Status:{' '}
                        <strong className="capitalize text-blue-300">{reg.status}</strong>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateRegistrationStatus(reg.id, 'approved')}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => updateRegistrationStatus(reg.id, 'rejected')}
                        className="px-3 py-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-500 text-white text-xs font-medium"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: STORE & ORDERS */}
      {activeTab === 'store' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!pName.trim()) return;
              await addStoreProduct({
                name: pName.trim(),
                category: pCategory,
                description: pDesc.trim() || 'Approved Nur PlayZ gaming gear.',
                priceInr: Number(pPrice) || 499,
                stock: Number(pStock) || 10,
                imageUrl: STORE_HEADSET_URL,
                sku: `NPZ-${Date.now().toString(36).slice(-4).toUpperCase()}`,
                active: true,
              });
              setPName('');
              setPDesc('');
            }}
            className="lg:col-span-5 rounded-2xl bg-[#0B1020] border border-slate-800 p-5 space-y-3"
          >
            <h2 className="text-base font-display font-bold text-white">Add Gaming Store Product</h2>
            <input
              type="text"
              required
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              placeholder="Product Name"
              className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white"
            />
            <select
              value={pCategory}
              onChange={(e) => setPCategory(e.target.value as StoreProduct['category'])}
              className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
            >
              {[
                'Gaming Accessories',
                'Gaming Headphones',
                'Gaming Mouse',
                'Gaming Keyboard',
                'Merchandise',
                'Gaming Clothing',
              ].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                min={1}
                value={pPrice}
                onChange={(e) => setPPrice(Number(e.target.value))}
                placeholder="Price (INR)"
                className="bg-[#11182C] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="number"
                min={0}
                value={pStock}
                onChange={(e) => setPStock(Number(e.target.value))}
                placeholder="Stock"
                className="bg-[#11182C] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <textarea
              rows={3}
              value={pDesc}
              onChange={(e) => setPDesc(e.target.value)}
              placeholder="Product specs and details..."
              className="w-full bg-[#11182C] border border-slate-800 rounded-xl p-3 text-xs text-white"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
            >
              Add Product to Store
            </button>
          </form>

          <div className="lg:col-span-7 rounded-2xl bg-[#0B1020] border border-slate-800 p-5 space-y-4">
            <h2 className="text-base font-display font-bold text-white">Store Orders ({orders.length})</h2>
            {orders.length === 0 ? (
              <p className="text-xs text-slate-400">No store orders recorded yet.</p>
            ) : (
              <div className="divide-y divide-slate-800/80 text-xs">
                {orders.map((ord) => (
                  <div key={ord.id} className="py-3 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white">{ord.customerName}</div>
                      <div className="text-slate-400 font-mono">
                        {ord.id} · {ord.itemsCount} items · {ord.paymentMode}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-emerald-400 tabular-nums">
                        {formatInr(ord.totalInr)}
                      </div>
                      <div className="text-blue-300 capitalize">{ord.status.replace('_', ' ')}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 6: YOUTUBE DATA API SYNC */}
      {activeTab === 'youtube' && (
        <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg font-display font-bold text-white">
              YouTube Data API v3 Automatic Sync
            </h2>
            <p className="text-xs text-slate-400">
              API key stays strictly in server secrets (<code>YOUTUBE_API_KEY</code>). Enter your
              Channel ID (starts with <code>UC...</code>) below to run a manual sync.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={ytChannelInput}
              onChange={(e) => setYtChannelInput(e.target.value)}
              placeholder="YouTube Channel ID (e.g. UCxxxxxxxxxxxxxxxxxxxxxx)"
              className="flex-1 bg-[#11182C] border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white font-mono"
            />
            <button
              type="button"
              disabled={ytSyncing}
              onClick={async () => {
                setYtSyncing(true);
                try {
                  await triggerYouTubeSync(ytChannelInput);
                } finally {
                  setYtSyncing(false);
                }
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold whitespace-nowrap"
            >
              <RefreshCw className={`w-4 h-4 ${ytSyncing ? 'animate-spin' : ''}`} />
              <span>Run Manual Sync</span>
            </button>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-300">Sync History &amp; Logs</h3>
            {youtubeState.logs.length === 0 ? (
              <p className="text-xs text-slate-500">No sync attempts recorded in this server session yet.</p>
            ) : (
              <div className="space-y-2">
                {youtubeState.logs.map((log, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-[#0F172D] border border-slate-800 px-4 py-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <span
                        className={`font-semibold uppercase mr-2 ${
                          log.status === 'success'
                            ? 'text-emerald-400'
                            : log.status === 'error'
                            ? 'text-rose-400'
                            : 'text-amber-300'
                        }`}
                      >
                        {log.status}
                      </span>
                      <span className="text-slate-300">{log.message}</span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-500 shrink-0">
                      {log.timestamp.slice(0, 19).replace('T', ' ')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 7: GOOGLE ADSENSE CONFIG & HONEST READINESS CHECKLIST */}
      {activeTab === 'adsense' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await saveAdSenseConfig(adDraft);
            }}
            className="lg:col-span-6 rounded-2xl bg-[#0B1020] border border-slate-800 p-6 space-y-5"
          >
            <div>
              <h2 className="text-lg font-display font-bold text-white">
                Google AdSense Configuration
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Scripts stay strictly disabled until Google approves Nur PlayZ and you toggle
                approval on below.
              </p>
            </div>

            <div>
              <label htmlFor="ad-pub-id" className="block text-xs text-slate-400 mb-1">
                AdSense Publisher ID
              </label>
              <input
                id="ad-pub-id"
                type="text"
                value={adDraft.publisherId}
                onChange={(e) => setAdDraft({ ...adDraft, publisherId: e.target.value })}
                placeholder="ca-pub-XXXXXXXXXXXXXXXX"
                className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono"
              />
            </div>

            <div className="space-y-2.5 text-xs text-slate-300">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={adDraft.verificationMetaAdded}
                  onChange={(e) =>
                    setAdDraft({ ...adDraft, verificationMetaAdded: e.target.checked })
                  }
                />
                <span>Official AdSense verification code added to index.html head</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={adDraft.adsTxtConfigured}
                  onChange={(e) => setAdDraft({ ...adDraft, adsTxtConfigured: e.target.checked })}
                />
                <span>ADSENSE_PUBLISHER_ID configured in server secrets for /ads.txt</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer text-emerald-300 font-medium">
                <input
                  type="checkbox"
                  checked={adDraft.approvedAndEnabled}
                  onChange={(e) =>
                    setAdDraft({ ...adDraft, approvedAndEnabled: e.target.checked })
                  }
                />
                <span>Google AdSense Approved — Enable Live Ad Scripts</span>
              </label>
            </div>

            <div className="space-y-3 pt-3 border-t border-slate-800">
              <div className="text-xs font-semibold text-white">Placement Slot IDs</div>
              {(Object.keys(adDraft.slots) as Array<keyof typeof adDraft.slots>).map((key) => (
                <div key={key} className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    aria-label={`Enable ${key} slot`}
                    checked={adDraft.slots[key].enabled}
                    onChange={(e) =>
                      setAdDraft({
                        ...adDraft,
                        slots: {
                          ...adDraft.slots,
                          [key]: { ...adDraft.slots[key], enabled: e.target.checked },
                        },
                      })
                    }
                  />
                  <span className="text-xs text-slate-300 w-36 shrink-0">{key}</span>
                  <input
                    type="text"
                    value={adDraft.slots[key].slotId}
                    onChange={(e) =>
                      setAdDraft({
                        ...adDraft,
                        slots: {
                          ...adDraft.slots,
                          [key]: { ...adDraft.slots[key], slotId: e.target.value },
                        },
                      })
                    }
                    placeholder="10-digit Slot ID"
                    className="flex-1 bg-[#11182C] border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white font-mono"
                  />
                </div>
              ))}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
            >
              Save AdSense Configuration
            </button>
          </form>

          {/* Honest AdSense Readiness Checklist + Guide */}
          <div className="lg:col-span-6 space-y-5">
            <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 space-y-4">
              <h2 className="text-lg font-display font-bold text-white">
                AdSense Readiness Checklist
              </h2>
              <div className="space-y-3">
                {readinessItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 text-xs border-b border-slate-800/70 pb-3 last:border-b-0 last:pb-0"
                  >
                    {item.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <CircleAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className="font-semibold text-slate-200">{item.label}</div>
                      <div className="text-slate-400 mt-0.5">{item.detail}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 space-y-2 text-xs text-slate-400 leading-relaxed">
              <h3 className="text-sm font-display font-bold text-white">
                AdSense Policy Setup Guide
              </h3>
              <p>
                1. Publish at least 10–15 original, long-form non-sample guides and news articles
                using the Articles CMS.
              </p>
              <p>
                2. Connect your custom HTTPS domain and submit <code>/sitemap.xml</code> in Google
                Search Console.
              </p>
              <p>
                3. Apply at Google AdSense, add the verification tag in <code>index.html</code>, and
                set <code>ADSENSE_PUBLISHER_ID</code> in server secrets so <code>/ads.txt</code>{' '}
                serves your live Publisher ID.
              </p>
              <p>
                4. Only enable ad placements after Google officially approves your site. Approval is
                determined solely by Google.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: SOCIAL LINKS, LEGAL EDITOR & GOOGLE SEARCH CONSOLE GUIDE */}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await saveSocialLinks(socialDraft);
            }}
            className="lg:col-span-5 rounded-2xl bg-[#0B1020] border border-slate-800 p-5 space-y-3"
          >
            <h2 className="text-base font-display font-bold text-white">
              Social Media &amp; Contact URLs
            </h2>
            {(
              [
                ['youtube', 'YouTube Channel URL'],
                ['facebook', 'Facebook Page URL'],
                ['instagram', 'Instagram URL'],
                ['kick', 'Kick Channel URL'],
                ['discord', 'Discord Invite URL'],
                ['contactEmail', 'Administrator Contact Email'],
                ['locationLabel', 'Footer Region Label'],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label htmlFor={`social-${key}`} className="block text-xs text-slate-400 mb-1">
                  {label}
                </label>
                <input
                  id={`social-${key}`}
                  type="text"
                  value={socialDraft[key]}
                  onChange={(e) => setSocialDraft({ ...socialDraft, [key]: e.target.value })}
                  className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
                />
              </div>
            ))}
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
            >
              Save Social &amp; Contact Settings
            </button>
          </form>

          <div className="lg:col-span-7 space-y-6">
            {/* Legal Page Editor */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!activeLegal) return;
                const nextSections = [...activeLegal.sections];
                if (nextSections[0]) {
                  nextSections[0] = { ...nextSections[0], body: legalBodyDraft };
                }
                await updateLegalPage(activeLegal.slug, {
                  ...activeLegal,
                  lastUpdated: new Date().toISOString().slice(0, 10),
                  summary: legalSummaryDraft,
                  sections: nextSections,
                });
              }}
              className="rounded-2xl bg-[#0B1020] border border-slate-800 p-5 space-y-3"
            >
              <h2 className="text-base font-display font-bold text-white">
                Edit Legal &amp; Policy Pages
              </h2>
              <select
                value={editingLegalSlug}
                onChange={(e) => {
                  const next = legalPages.find((p) => p.slug === e.target.value);
                  setEditingLegalSlug(e.target.value);
                  if (next) {
                    setLegalSummaryDraft(next.summary);
                    setLegalBodyDraft(next.sections[0]?.body || '');
                  }
                }}
                className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              >
                {legalPages.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={legalSummaryDraft}
                onChange={(e) => setLegalSummaryDraft(e.target.value)}
                className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
              />
              <textarea
                rows={4}
                value={legalBodyDraft}
                onChange={(e) => setLegalBodyDraft(e.target.value)}
                className="w-full bg-[#11182C] border border-slate-800 rounded-xl p-3 text-xs text-white"
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
              >
                Save Policy Update
              </button>
            </form>

            {/* Google Search Console Setup Guide */}
            <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-5 space-y-2 text-xs text-slate-400 leading-relaxed">
              <h3 className="text-sm font-display font-bold text-white">
                Google Search Console &amp; SEO Setup Guide
              </h3>
              <p>
                1. Add your live Nur PlayZ domain as a property in{' '}
                <strong>Google Search Console</strong> and verify via DNS TXT record.
              </p>
              <p>
                2. Submit your live XML sitemap URL: <code className="text-blue-300">/sitemap.xml</code>
              </p>
              <p>
                3. Verify <code className="text-blue-300">/robots.txt</code> allows Googlebot and
                Mediapartners-Google across all public Game Hubs and News Articles.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
