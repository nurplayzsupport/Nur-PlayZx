import React, { useMemo, useState } from 'react';
import {
  Bell,
  Calendar,
  ExternalLink,
  Megaphone,
  Radio,
  RefreshCw,
  Share2,
  ShieldCheck,
  Tv,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BRAND_LOGO_URL, HERO_ARENA_URL } from '../data/seedData';
import { MediaImage } from '../components/MediaImage';
import { LIVE_PLATFORM_META, PlatformBrandIcon } from '../components/SocialIcons';
import type { LivePlatform, LiveStreamItem } from '../types/nurplayz';
import {
  isSafeHttpUrl,
  resolveOfficialStreamEmbed,
  selectPrimaryLiveStream,
} from '../utils/nurPlayzLogic';

const PLATFORM_TABS: Array<{ id: 'all' | LivePlatform; label: string }> = [
  { id: 'all', label: 'All Platforms' },
  { id: 'youtube', label: 'YouTube Live' },
  { id: 'facebook', label: 'Facebook Live' },
  { id: 'kick', label: 'Kick Live' },
  { id: 'instagram', label: 'Instagram Live' },
];

export function LiveStreamingPage() {
  const {
    navigate,
    liveStreams,
    liveAutoStatus,
    liveLoading,
    refreshLiveAutoStatus,
    socialLinks,
    youtubeState,
    showToast,
  } = useApp();

  const [selectedPlatform, setSelectedPlatform] = useState<'all' | LivePlatform>('all');
  const [selectedStreamId, setSelectedStreamId] = useState<string | null>(null);
  const [embedBlockedFallback, setEmbedBlockedFallback] = useState(false);

  // Merge verified auto-detected YouTube Live broadcast if YouTube Data API confirms isLive === true
  const combinedStreams = useMemo<LiveStreamItem[]>(() => {
    if (liveAutoStatus.youtube.isLive && liveAutoStatus.youtube.videoId) {
      const autoItem: LiveStreamItem = {
        id: `auto-yt-${liveAutoStatus.youtube.videoId}`,
        platform: 'youtube',
        title: liveAutoStatus.youtube.title || 'Nur PlayZ YouTube Live Broadcast',
        description:
          'Automatically verified active broadcast on the official Nur PlayZ YouTube channel via YouTube Data API v3.',
        streamUrl:
          liveAutoStatus.youtube.watchUrl ||
          `https://www.youtube.com/watch?v=${liveAutoStatus.youtube.videoId}`,
        embedUrl: `https://www.youtube-nocookie.com/embed/${liveAutoStatus.youtube.videoId}?autoplay=0&mute=1&rel=0`,
        thumbnailUrl: liveAutoStatus.youtube.thumbnailUrl || HERO_ARENA_URL,
        status: 'live',
        scheduledAt: 'Live Now (Verified via YouTube API)',
        announcement: 'Live broadcast detected automatically from the official Nur PlayZ channel.',
        featured: true,
        gameLabel: 'Nur PlayZ Live',
        isAutoDetected: true,
      };
      return [autoItem, ...liveStreams];
    }
    return liveStreams;
  }, [liveStreams, liveAutoStatus]);

  const filteredStreams = useMemo(() => {
    if (selectedPlatform === 'all') return combinedStreams;
    return combinedStreams.filter((s) => s.platform === selectedPlatform);
  }, [combinedStreams, selectedPlatform]);

  const { activeLive, primaryStream } = useMemo(
    () => selectPrimaryLiveStream(filteredStreams),
    [filteredStreams]
  );

  const currentStream =
    filteredStreams.find((s) => s.id === selectedStreamId) || primaryStream || null;

  const embedResolution = useMemo(() => {
    if (!currentStream) {
      return { embedUrl: null, canEmbed: false, reason: 'No stream configured for this platform yet.' };
    }
    return resolveOfficialStreamEmbed(
      currentStream.platform,
      currentStream.streamUrl,
      currentStream.embedUrl
    );
  }, [currentStream]);

  const upcomingSchedules = useMemo(
    () => combinedStreams.filter((s) => s.status === 'upcoming'),
    [combinedStreams]
  );

  const recentStreams = useMemo(
    () => combinedStreams.filter((s) => s.status === 'ended' || s.status === 'offline'),
    [combinedStreams]
  );

  const announcements = useMemo(
    () => combinedStreams.filter((s) => Boolean(s.announcement?.trim())),
    [combinedStreams]
  );

  const handleShareStream = async () => {
    const shareUrl = `${window.location.origin}/live`;
    const shareTitle = currentStream
      ? `${currentStream.title} | Nur PlayZ Live`
      : 'Nur PlayZ Live Streaming Hub';
    try {
      if (navigator.share) {
        await navigator.share({ title: shareTitle, url: shareUrl });
        return;
      }
    } catch {
      // Fallback to clipboard copy
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Live Hub link copied to clipboard.', 'success');
    } catch {
      showToast(`Share link: ${shareUrl}`, 'info');
    }
  };

  const platformMeta = currentStream ? LIVE_PLATFORM_META[currentStream.platform] : null;
  const isCurrentLive = currentStream?.status === 'live';

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-10 space-y-10">
      {/* Header + Status Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>Home</span>
            <span aria-hidden="true">/</span>
            <span className="text-blue-300">Live Streaming Hub</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl md:text-4xl font-display font-bold text-white">
              Nur PlayZ Live Hub
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border ${
                activeLive
                  ? 'bg-red-500/15 border-red-500/40 text-red-300'
                  : 'bg-slate-800/80 border-slate-700 text-slate-300'
              }`}
            >
              <Radio className={`w-3.5 h-3.5 ${activeLive ? 'text-red-400' : 'text-slate-400'}`} />
              <span>{activeLive ? 'LIVE NOW' : 'OFFLINE · UPCOMING'}</span>
            </span>
          </div>
          <p className="text-sm text-slate-400 max-w-2xl">
            Watch official Nur PlayZ livestreams across YouTube Live, Facebook Live, Kick Live, and
            Instagram Live. Live status is verified via official APIs or Admin controls—never faked.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => refreshLiveAutoStatus(true)}
            disabled={liveLoading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F162A] hover:bg-[#172240] border border-slate-800 text-xs font-semibold text-slate-200 transition-colors min-h-[42px] disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 text-blue-400 ${liveLoading ? 'animate-spin' : ''}`} />
            <span>{liveLoading ? 'Checking Live Status...' : 'Check Live Status'}</span>
          </button>
          <button
            type="button"
            onClick={handleShareStream}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition-colors min-h-[42px]"
          >
            <Share2 className="w-4 h-4" />
            <span>Share Live Hub</span>
          </button>
        </div>
      </div>

      {/* Platform Selection Tabs */}
      <div
        role="tablist"
        aria-label="Streaming platform filter"
        className="flex flex-wrap items-center gap-2"
      >
        {PLATFORM_TABS.map((tab) => {
          const active = selectedPlatform === tab.id;
          const hasLiveOnTab =
            tab.id === 'all'
              ? combinedStreams.some((s) => s.status === 'live')
              : combinedStreams.some((s) => s.platform === tab.id && s.status === 'live');
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setSelectedPlatform(tab.id);
                setSelectedStreamId(null);
                setEmbedBlockedFallback(false);
              }}
              className={`inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors min-h-[42px] ${
                active
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#0B1020] hover:bg-[#121B35] border border-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              {tab.id !== 'all' ? (
                <PlatformBrandIcon platform={tab.id} className="w-4 h-4" />
              ) : (
                <Tv className="w-4 h-4" />
              )}
              <span>{tab.label}</span>
              {hasLiveOnTab && (
                <span className="w-2 h-2 rounded-full bg-red-400 shrink-0" aria-label="Live" />
              )}
            </button>
          );
        })}
      </div>

      {/* Main Responsive 16:9 Stage + Side Info */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          {/* 16:9 Video Stage (No ads placed over or around the player) */}
          <div className="rounded-2xl overflow-hidden bg-[#0B1020] border border-slate-800">
            {liveLoading ? (
              <div className="relative aspect-video w-full bg-[#060913] flex flex-col items-center justify-center gap-3 p-6 text-center">
                <RefreshCw className="w-7 h-7 text-blue-400 animate-spin" />
                <div className="text-sm font-medium text-slate-200">
                  Checking official broadcast status...
                </div>
              </div>
            ) : currentStream &&
              embedResolution.canEmbed &&
              embedResolution.embedUrl &&
              !embedBlockedFallback &&
              (isCurrentLive || currentStream.platform === 'kick') ? (
              <div className="relative aspect-video w-full bg-[#060913]">
                <iframe
                  key={embedResolution.embedUrl}
                  src={embedResolution.embedUrl}
                  title={`${currentStream.title} — Official ${platformMeta?.label || 'Live'} Player`}
                  className="w-full h-full border-0"
                  allow="encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                  onError={() => setEmbedBlockedFallback(true)}
                />
              </div>
            ) : (
              <div className="relative min-h-[300px] sm:aspect-video w-full bg-[#060913] overflow-hidden flex flex-col">
                <MediaImage
                  src={currentStream?.thumbnailUrl || HERO_ARENA_URL}
                  alt={currentStream?.title || 'Nur PlayZ Live Broadcast Stage'}
                  className="absolute inset-0 w-full h-full object-cover opacity-40"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#060811] via-[#060811]/75 to-[#060811]/45"
                />
                <div className="relative z-10 flex-1 flex flex-col justify-between gap-6 p-5 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold ${
                        isCurrentLive
                          ? 'bg-red-600 text-white'
                          : 'bg-[#0E162B]/90 border border-slate-700 text-slate-200'
                      }`}
                    >
                      <Radio className="w-3.5 h-3.5" />
                      <span>
                        {isCurrentLive
                          ? `LIVE ON ${platformMeta?.label.toUpperCase()}`
                          : currentStream?.status === 'upcoming'
                          ? 'OFFLINE · NEXT SCHEDULED STREAM'
                          : 'STREAM OFFLINE'}
                      </span>
                    </span>
                    {currentStream?.scheduledAt && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#0E162B]/90 border border-slate-700 text-xs text-blue-200">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{currentStream.scheduledAt}</span>
                      </span>
                    )}
                  </div>

                  <div className="space-y-3 max-w-2xl">
                    <h2 className="text-xl sm:text-2xl font-display font-bold text-white leading-tight">
                      {currentStream?.title || 'No Live Broadcast Scheduled Yet'}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {embedResolution.reason ||
                        'Nur PlayZ is currently offline. Watch on the official channel or check the upcoming schedule below.'}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {currentStream && isSafeHttpUrl(currentStream.streamUrl) && (
                        <a
                          href={currentStream.streamUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition-colors min-h-[42px] ${
                            platformMeta?.buttonClass || 'bg-blue-600 hover:bg-blue-500 text-white'
                          }`}
                        >
                          <PlatformBrandIcon platform={currentStream.platform} className="w-4 h-4" />
                          <span>Watch on {platformMeta?.label}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {isSafeHttpUrl(socialLinks.discord) && (
                        <a
                          href={socialLinks.discord}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#101830]/95 hover:bg-[#19264B] border border-slate-700 text-xs font-semibold text-slate-100 transition-colors min-h-[42px]"
                        >
                          <Bell className="w-4 h-4 text-indigo-400" />
                          <span>Get Discord Live Alerts</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Stream Details Strip Under Player */}
            {currentStream && (
              <div className="p-5 sm:p-6 border-t border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className={`inline-flex items-center gap-1.5 font-semibold ${platformMeta?.accentClass}`}>
                        <PlatformBrandIcon platform={currentStream.platform} className="w-3.5 h-3.5" />
                        <span>{platformMeta?.label}</span>
                      </span>
                      {currentStream.gameLabel && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-slate-300">{currentStream.gameLabel}</span>
                        </>
                      )}
                      {currentStream.scheduledAt && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{currentStream.scheduledAt}</span>
                        </>
                      )}
                    </div>
                    <h2 className="text-xl font-display font-bold text-white">
                      {currentStream.title}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {isSafeHttpUrl(currentStream.streamUrl) && (
                      <a
                        href={currentStream.streamUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors min-h-[40px] ${
                          platformMeta?.buttonClass || 'bg-blue-600 hover:bg-blue-500 text-white'
                        }`}
                      >
                        <span>Watch on Original Platform</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={handleShareStream}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#111932] hover:bg-[#1A264A] border border-slate-700 text-xs font-semibold text-slate-200 min-h-[40px]"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Share</span>
                    </button>
                  </div>
                </div>

                {currentStream.description && (
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {currentStream.description}
                  </p>
                )}

                {embedResolution.canEmbed && currentStream.platform === 'kick' && !isCurrentLive && (
                  <div className="text-xs text-slate-400 bg-[#0F162B] border border-slate-800 rounded-xl px-3.5 py-2.5">
                    Official Kick player loaded with sound muted and autoplay disabled. If the
                    channel is currently offline, use the Watch on Original Platform button to view
                    past VODs on Kick.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Stream Announcements */}
          <section className="rounded-2xl bg-[#0B1020] border border-slate-800 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-violet-400" />
              <h2 className="text-lg font-display font-bold text-white">Stream Announcements</h2>
            </div>
            {announcements.length > 0 ? (
              <div className="space-y-3">
                {announcements.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl bg-[#0F162B] border border-slate-800 p-4 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className={`font-semibold ${LIVE_PLATFORM_META[item.platform].accentClass}`}>
                        {LIVE_PLATFORM_META[item.platform].label}
                      </span>
                      {item.scheduledAt && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.scheduledAt}</span>
                        </>
                      )}
                    </div>
                    <p className="text-sm text-slate-200 leading-relaxed">{item.announcement}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                No stream announcements posted yet. Check back before weekend custom rooms.
              </p>
            )}
          </section>
        </div>

        {/* Right Sidebar: Featured Streamer + Platform Automation Notes */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Featured Streamer Card */}
          <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 space-y-5">
            <div className="flex items-center gap-4">
              <img
                src={BRAND_LOGO_URL}
                alt="Nur PlayZ Featured Streamer"
                className="w-16 h-16 rounded-full object-cover border-2 border-red-500/80 shrink-0"
              />
              <div>
                <div className="text-xs text-blue-300 font-medium">Featured Streamer</div>
                <h2 className="text-xl font-display font-bold text-white">Nur PlayZ</h2>
                <div className="text-xs text-slate-400 mt-0.5">
                  Free Fire India · Free Fire MAX · Gangstar Mirage City
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Creator-led tactical gameplay, custom squad lobbies, sensitivity breakdowns, and live
              community challenges streamed across YouTube, Kick, Facebook, and Instagram.
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  { key: 'youtube', label: 'YouTube', url: socialLinks.youtube },
                  { key: 'kick', label: 'Kick', url: socialLinks.kick },
                  { key: 'facebook', label: 'Facebook', url: socialLinks.facebook },
                  { key: 'instagram', label: 'Instagram', url: socialLinks.instagram },
                ] as const
              ).map((ch) => (
                <a
                  key={ch.key}
                  href={ch.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#111932] hover:bg-[#19264B] border border-slate-800 text-xs font-semibold text-slate-100 transition-colors min-h-[40px]"
                >
                  <PlatformBrandIcon platform={ch.key} className="w-4 h-4" />
                  <span>{ch.label}</span>
                </a>
              ))}
            </div>

            <button
              type="button"
              onClick={() => navigate('/social')}
              className="w-full py-2.5 rounded-xl bg-[#101830] hover:bg-blue-600 border border-slate-700 text-xs font-semibold text-white transition-colors"
            >
              Open Full Social Media Hub
            </button>
          </div>

          {/* Transparent Platform Detection Status */}
          <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-display font-bold text-white">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Official Platform Status</span>
            </div>
            <div className="space-y-2.5 text-xs text-slate-400 leading-relaxed">
              <div className="rounded-xl bg-[#0F162B] border border-slate-800 p-3">
                <div className="font-semibold text-red-300">YouTube Data API v3</div>
                <p className="mt-1">{liveAutoStatus.youtube.message}</p>
              </div>
              <div className="rounded-xl bg-[#0F162B] border border-slate-800 p-3">
                <div className="font-semibold text-emerald-300">Kick Official Embed</div>
                <p className="mt-1">{liveAutoStatus.kick.message}</p>
              </div>
              <div className="rounded-xl bg-[#0F162B] border border-slate-800 p-3">
                <div className="font-semibold text-blue-300">Facebook Live</div>
                <p className="mt-1">{liveAutoStatus.facebook.message}</p>
              </div>
              <div className="rounded-xl bg-[#0F162B] border border-slate-800 p-3">
                <div className="font-semibold text-pink-300">Instagram Live</div>
                <p className="mt-1">{liveAutoStatus.instagram.message}</p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Upcoming Live Schedules */}
      <section className="space-y-5 pt-4 border-t border-slate-800/80">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-display font-bold text-white">Upcoming Live Schedules</h2>
            <p className="text-sm text-slate-400 mt-1">
              Select any scheduled broadcast to preview details or open the official channel.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/tournaments')}
            className="text-xs font-semibold text-blue-400 hover:text-blue-300 self-start sm:self-auto"
          >
            View Tournament Schedule →
          </button>
        </div>

        {upcomingSchedules.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {upcomingSchedules.map((item) => {
              const meta = LIVE_PLATFORM_META[item.platform];
              const isSelected = currentStream?.id === item.id;
              return (
                <article
                  key={item.id}
                  className={`rounded-2xl overflow-hidden bg-[#0B1020] border flex flex-col justify-between transition-colors ${
                    isSelected ? 'border-blue-500' : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="relative h-36 overflow-hidden">
                    <MediaImage
                      src={item.thumbnailUrl || HERO_ARENA_URL}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-black/30 to-transparent" />
                    <div className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#060913]/85 border border-slate-700/80 text-[11px] font-semibold text-white">
                      <PlatformBrandIcon platform={item.platform} className={`w-3.5 h-3.5 ${meta.accentClass}`} />
                      <span>{meta.shortLabel}</span>
                    </div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <div className="text-xs text-blue-300 font-medium">
                        {item.scheduledAt || 'Schedule TBA'}
                      </div>
                      <h3 className="text-sm font-display font-bold text-white leading-snug line-clamp-2">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-2">{item.description}</p>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPlatform('all');
                          setSelectedStreamId(item.id);
                          setEmbedBlockedFallback(false);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="flex-1 py-2 px-3 rounded-xl bg-[#111932] hover:bg-blue-600 text-xs font-semibold text-white transition-colors"
                      >
                        Load Stage
                      </button>
                      {isSafeHttpUrl(item.streamUrl) && (
                        <a
                          href={item.streamUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${item.title} on ${meta.label}`}
                          className="p-2 rounded-xl bg-[#111932] hover:bg-[#1B284D] border border-slate-800 text-slate-300 hover:text-white"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 text-sm text-slate-400">
            No upcoming streams scheduled right now. Administrators can schedule new broadcasts in
            the Admin Dashboard.
          </div>
        )}
      </section>

      {/* Recent Livestreams & Official Replay Links */}
      <section className="space-y-5 pt-4 border-t border-slate-800/80">
        <div>
          <h2 className="text-2xl font-display font-bold text-white">Recent Livestreams</h2>
          <p className="text-sm text-slate-400 mt-1">
            Catch up on past Nur PlayZ broadcasts and official YouTube stream archives.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {recentStreams.map((item) => {
            const meta = LIVE_PLATFORM_META[item.platform];
            return (
              <article
                key={item.id}
                className="rounded-2xl overflow-hidden bg-[#0B1020] border border-slate-800 flex flex-col justify-between"
              >
                <div className="relative h-40 overflow-hidden">
                  <MediaImage
                    src={item.thumbnailUrl || HERO_ARENA_URL}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-black/30 to-transparent" />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="text-xs text-slate-400">
                      <span className={meta.accentClass}>{meta.label}</span>
                      {item.scheduledAt && ` · ${item.scheduledAt}`}
                    </div>
                    <h3 className="text-base font-display font-bold text-white mt-1 line-clamp-2">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">{item.description}</p>
                  </div>
                  {isSafeHttpUrl(item.streamUrl) && (
                    <a
                      href={item.streamUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#111932] hover:bg-blue-600 text-xs font-semibold text-white transition-colors"
                    >
                      <span>Watch Archive on {meta.shortLabel}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}

          {youtubeState.videos.slice(0, 2).map((video) => (
            <a
              key={video.id}
              href={video.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl overflow-hidden bg-[#0B1020] border border-slate-800 hover:border-slate-700 flex flex-col justify-between group"
            >
              <div className="h-40 overflow-hidden">
                <MediaImage
                  src={video.thumbnail}
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform"
                />
              </div>
              <div className="p-5 space-y-2">
                <div className="text-xs text-red-400 font-medium">YouTube Synced Video</div>
                <h3 className="text-base font-display font-bold text-white line-clamp-2 group-hover:text-blue-300">
                  {video.title}
                </h3>
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
