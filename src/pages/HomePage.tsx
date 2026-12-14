import React, { useMemo } from 'react';
import {
  ArrowRight,
  Calendar,
  ChevronRight,
  ExternalLink,
  Film,
  Gamepad2,
  Heart,
  MessageCircle,
  PlaySquare,
  Radio,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Trophy,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BRAND_LOGO_URL, HERO_ARENA_URL } from '../data/seedData';
import { MediaImage } from '../components/MediaImage';
import { AdSenseUnit } from '../components/AdSenseUnit';
import {
  getSocialPlatformCards,
  LIVE_PLATFORM_META,
  PlatformBrandIcon,
} from '../components/SocialIcons';
import {
  formatInr,
  isSafeHttpUrl,
  selectPrimaryLiveStream,
} from '../utils/nurPlayzLogic';

export function HomePage() {
  const {
    navigate,
    games,
    articles,
    tournaments,
    posts,
    products,
    youtubeState,
    socialLinks,
    liveStreams,
    liveAutoStatus,
    showToast,
  } = useApp();

  const publishedArticles = articles.filter((a) => a.published).slice(0, 4);
  const featuredTournaments = tournaments.slice(0, 3);
  const activeCommunityPosts = posts.filter((p) => p.status === 'active').slice(0, 3);
  const featuredProducts = products.filter((p) => p.active).slice(0, 3);
  const socialCards = getSocialPlatformCards(socialLinks);

  const { activeLive, primaryStream } = useMemo(() => {
    if (liveAutoStatus.youtube.isLive && liveAutoStatus.youtube.videoId) {
      const autoLive = {
        id: `auto-yt-${liveAutoStatus.youtube.videoId}`,
        platform: 'youtube' as const,
        title: liveAutoStatus.youtube.title || 'Nur PlayZ Live Broadcast',
        description:
          'Verified live broadcast currently streaming on the official Nur PlayZ YouTube channel.',
        streamUrl:
          liveAutoStatus.youtube.watchUrl ||
          `https://www.youtube.com/watch?v=${liveAutoStatus.youtube.videoId}`,
        thumbnailUrl: liveAutoStatus.youtube.thumbnailUrl || HERO_ARENA_URL,
        status: 'live' as const,
        scheduledAt: 'Live Now (Verified via YouTube API)',
        featured: true,
        gameLabel: 'Nur PlayZ Live',
      };
      return { activeLive: autoLive, primaryStream: autoLive };
    }
    return selectPrimaryLiveStream(liveStreams);
  }, [liveStreams, liveAutoStatus]);

  const upcomingStreams = useMemo(
    () => liveStreams.filter((s) => s.status === 'upcoming').slice(0, 3),
    [liveStreams]
  );

  const handleShareSite = async () => {
    const url = window.location.origin;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Nur PlayZ — Your Gaming Universe. Your Community.',
          url,
        });
        return;
      }
    } catch {
      // Fallback
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast('Website link copied to clipboard.', 'success');
    } catch {
      showToast(`Share Nur PlayZ: ${url}`, 'info');
    }
  };

  return (
    <div className="w-full">
      {/* 1. FEATURED GAMING HERO BANNER */}
      <section className="relative overflow-hidden border-b border-slate-800/80">
        <div className="absolute inset-0">
          <MediaImage
            src={HERO_ARENA_URL}
            alt="Nur PlayZ esports arena"
            loading="eager"
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060811] via-[#060811]/75 to-[#060811]/55" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 md:px-6 pt-12 pb-12 md:pt-20 md:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div className="flex items-center gap-3 text-xs font-medium text-blue-300">
                <span>Independent Gaming Community</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span>India &amp; Global</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold tracking-tight text-white leading-[1.1] max-w-2xl">
                Your Gaming Universe. Your Community.
              </h1>

              <p className="text-base text-slate-300 leading-relaxed max-w-xl">
                Nur PlayZ brings together Free Fire India, Free Fire MAX, and Gangstar Mirage City
                players with multi-platform livestreams, original guides, fair-play custom
                tournaments, YouTube highlights, and active community discussions—100% free to join.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/games')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors min-h-[44px]"
                >
                  <span>Explore Game Hubs</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/live')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0E162A] hover:bg-[#15203C] border border-slate-700/80 text-slate-200 text-sm font-medium transition-colors min-h-[44px]"
                >
                  <Radio className={`w-4 h-4 ${activeLive ? 'text-red-400' : 'text-violet-400'}`} />
                  <span>{activeLive ? 'Watch Live Now' : 'Live Streaming Hub'}</span>
                </button>
              </div>
            </div>

            {/* Right Brand Feature Card */}
            <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl bg-[#0B1020]/90 backdrop-blur-md border border-slate-800 p-6">
              <div className="flex items-center gap-4">
                <img
                  src={BRAND_LOGO_URL}
                  alt="Nur PlayZ official brand emblem"
                  className="w-20 h-20 rounded-full object-cover border-2 border-red-500/80 shrink-0"
                />
                <div>
                  <div className="text-xl font-display font-bold text-white">Nur PlayZ</div>
                  <p className="text-xs text-slate-400 mt-1">
                    Built for Android-first competitive gamers, creators, and esports squads.
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-800/80 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-xs text-slate-400">Active Game Hubs</div>
                  <div className="text-xl font-display font-bold text-white tabular-nums mt-0.5">
                    {games.length}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Original Guides</div>
                  <div className="text-xl font-display font-bold text-white tabular-nums mt-0.5">
                    {articles.filter((a) => a.published).length}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Tournaments Listed</div>
                  <div className="text-xl font-display font-bold text-white tabular-nums mt-0.5">
                    {tournaments.length}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Community Access</div>
                  <div className="text-xl font-display font-bold text-emerald-400 mt-0.5">
                    100% Free
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Quick Destination Strip below Hero */}
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                title: 'Live Streaming Hub',
                desc: 'YouTube, Kick, Facebook & IG',
                path: '/live',
                icon: Radio,
                accent: 'text-red-400',
              },
              {
                title: 'Dedicated Game Hubs',
                desc: 'Isolated guides & scrims per game',
                path: '/games',
                icon: Gamepad2,
                accent: 'text-blue-400',
              },
              {
                title: 'Fair-Play Tournaments',
                desc: 'Solo, Duo & Squad brackets',
                path: '/tournaments',
                icon: Trophy,
                accent: 'text-violet-400',
              },
              {
                title: 'Social Media Hub',
                desc: '5 official channels & Discord',
                path: '/social',
                icon: Share2,
                accent: 'text-emerald-400',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className="text-left rounded-xl bg-[#0B1020]/85 hover:bg-[#101830] border border-slate-800/90 p-4 transition-colors group"
                >
                  <Icon className={`w-5 h-5 ${item.accent} mb-2.5`} />
                  <div className="text-sm font-semibold text-white group-hover:text-blue-300 transition-colors">
                    {item.title}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">{item.desc}</div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. CURRENTLY LIVE STREAMING SECTION */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold mb-1.5">
              <Radio className={`w-4 h-4 ${activeLive ? 'text-red-400' : 'text-blue-400'}`} />
              <span className={activeLive ? 'text-red-300' : 'text-blue-300'}>
                {activeLive ? 'VERIFIED LIVE BROADCAST' : 'OFFLINE · UPCOMING LIVE STREAM'}
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-white">
              {activeLive ? 'Currently Live on Nur PlayZ' : 'Nur PlayZ Live Streaming Hub'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/live')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap"
          >
            <span>Open Live Hub</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Primary Live / Upcoming Feature Card */}
          <div className="lg:col-span-8 rounded-2xl overflow-hidden bg-[#0B1020] border border-slate-800 grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-5 relative min-h-[210px] overflow-hidden">
              <MediaImage
                src={primaryStream?.thumbnailUrl || HERO_ARENA_URL}
                alt={primaryStream?.title || 'Nur PlayZ Live Stream'}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-black/30 to-transparent" />
              <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#060913]/90 border border-slate-700 text-xs font-semibold text-white">
                <Radio className={`w-3.5 h-3.5 ${activeLive ? 'text-red-400' : 'text-slate-400'}`} />
                <span>{activeLive ? 'LIVE NOW' : 'UPCOMING'}</span>
              </div>
            </div>

            <div className="md:col-span-7 p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                {primaryStream && (
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span
                      className={`inline-flex items-center gap-1.5 font-semibold ${
                        LIVE_PLATFORM_META[primaryStream.platform].accentClass
                      }`}
                    >
                      <PlatformBrandIcon platform={primaryStream.platform} className="w-3.5 h-3.5" />
                      <span>{LIVE_PLATFORM_META[primaryStream.platform].label}</span>
                    </span>
                    {primaryStream.scheduledAt && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-blue-300">
                          <Calendar className="w-3.5 h-3.5" />
                          {primaryStream.scheduledAt}
                        </span>
                      </>
                    )}
                  </div>
                )}

                <h3 className="text-xl font-display font-bold text-white leading-snug">
                  {primaryStream?.title || 'Next Nur PlayZ Live Broadcast'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed line-clamp-3">
                  {primaryStream?.description ||
                    'No stream is currently live. Watch upcoming Free Fire India, Free Fire MAX, and Gangstar Mirage City broadcasts across YouTube, Kick, Facebook, and Instagram.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/live')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors min-h-[42px]"
                >
                  <Radio className="w-4 h-4" />
                  <span>{activeLive ? 'Watch Live Player' : 'View Stream Stage & Schedule'}</span>
                </button>
                {primaryStream && isSafeHttpUrl(primaryStream.streamUrl) && (
                  <a
                    href={primaryStream.streamUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#111932] hover:bg-[#19264B] border border-slate-700 text-xs font-semibold text-slate-200 min-h-[42px]"
                  >
                    <span>Watch on {LIVE_PLATFORM_META[primaryStream.platform].shortLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Upcoming Schedule Sidebar */}
          <div className="lg:col-span-4 rounded-2xl bg-[#0B1020] border border-slate-800 p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="text-xs font-semibold text-slate-300">Next Scheduled Streams</div>
              <div className="space-y-2.5">
                {upcomingStreams.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate('/live')}
                    className="w-full text-left rounded-xl bg-[#0F162B] hover:bg-[#15203E] border border-slate-800 p-3 transition-colors space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          LIVE_PLATFORM_META[item.platform].accentClass
                        }`}
                      >
                        <PlatformBrandIcon platform={item.platform} className="w-3 h-3" />
                        <span>{LIVE_PLATFORM_META[item.platform].shortLabel}</span>
                      </span>
                      <span className="text-slate-400">{item.scheduledAt}</span>
                    </div>
                    <div className="text-xs font-semibold text-white line-clamp-1">{item.title}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-400">4 Supported Platforms</span>
              <button
                type="button"
                onClick={() => navigate('/live')}
                className="font-semibold text-blue-400 hover:text-blue-300"
              >
                Full Schedule →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURED GAMES */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-12 border-t border-slate-800/70">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-white">
              Featured Game Hubs
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Open any game hub to view only its dedicated guides, news, discussions, and tournaments.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/games')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap"
          >
            <span>All Game Hubs</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {games.slice(0, 3).map((game, idx) => (
            <article
              key={game.id}
              className={`${
                idx === 0 ? 'lg:col-span-6' : 'lg:col-span-3'
              } rounded-2xl overflow-hidden bg-[#0B1020] border border-slate-800 flex flex-col justify-between group`}
            >
              <div className={`relative ${idx === 0 ? 'h-60' : 'h-48'} overflow-hidden`}>
                <MediaImage
                  src={game.bannerUrl}
                  alt={game.name}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-black/35 to-transparent" />
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="text-xs text-slate-400">
                    {game.genre} <span aria-hidden="true">·</span> {game.platform}
                  </div>
                  <h3 className="text-xl font-display font-bold text-white mt-1.5">{game.name}</h3>
                  <p className="text-sm text-slate-400 mt-2 line-clamp-2">{game.tagline}</p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/games/${game.slug}`)}
                  className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-xl bg-[#111932] hover:bg-blue-600 text-sm font-medium text-white transition-colors"
                >
                  <span>Open {game.name} Hub</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. LATEST YOUTUBE VIDEOS */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-12 border-t border-slate-800/70">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-white">
              Latest YouTube Videos
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Official gameplay uploads synced from @NurPlayZx via YouTube Data API v3.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={socialLinks.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-red-400 hover:text-red-300 whitespace-nowrap"
            >
              <span>Subscribe @NurPlayZx</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => navigate('/videos')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap"
            >
              <span>Videos Hub</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {youtubeState.videos.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {youtubeState.videos.slice(0, 3).map((video) => (
              <a
                key={video.id}
                href={video.watchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-2xl overflow-hidden bg-[#0B1020] border border-slate-800 hover:border-slate-700 flex flex-col group"
              >
                <div className="h-44 overflow-hidden">
                  <MediaImage
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform"
                  />
                </div>
                <div className="p-5 space-y-1.5">
                  <div className="text-xs text-red-400 font-medium">{video.category}</div>
                  <h3 className="text-base font-display font-bold text-white line-clamp-2 group-hover:text-blue-300">
                    {video.title}
                  </h3>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-red-500/15 text-red-400 flex items-center justify-center shrink-0">
                <PlaySquare className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-display font-bold text-white">
                  Official @NurPlayZx YouTube Videos
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
                  Connect <code className="text-slate-300">YOUTUBE_API_KEY</code> and your Channel ID
                  in the Admin Dashboard to automatically display latest gameplay uploads—zero fake
                  placeholder videos.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={socialLinks.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold min-h-[40px]"
              >
                <PlatformBrandIcon platform="youtube" className="w-4 h-4" />
                <span>Subscribe on YouTube</span>
              </a>
              <button
                type="button"
                onClick={() => navigate('/videos')}
                className="px-4 py-2.5 rounded-xl bg-[#111932] hover:bg-[#19264B] border border-slate-700 text-xs font-semibold text-slate-200 min-h-[40px]"
              >
                Sync Guide
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 5. LATEST SHORTS */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-12 border-t border-slate-800/70">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-white">
              Latest Reels &amp; Shorts
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Quick mobile clutches, headshot drills, and vertical gaming clips from @NurPlayZx.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shorts')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-violet-400 hover:text-violet-300 whitespace-nowrap"
          >
            <span>Open Shorts Hub</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {youtubeState.shorts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {youtubeState.shorts.slice(0, 4).map((short) => (
              <a
                key={short.id}
                href={short.watchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-2xl overflow-hidden bg-[#0B1020] border border-slate-800 hover:border-violet-500/40 flex flex-col group"
              >
                <div className="aspect-[9/14] overflow-hidden">
                  <MediaImage
                    src={short.thumbnail}
                    alt={short.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform"
                  />
                </div>
                <div className="p-3.5">
                  <div className="text-xs font-semibold text-white line-clamp-2 group-hover:text-violet-300">
                    {short.title}
                  </div>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-violet-500/15 text-violet-400 flex items-center justify-center shrink-0">
                <Film className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-display font-bold text-white">
                  Vertical Highlights &amp; Reels Ready to Sync
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
                  Published Shorts (&le; 60s) sync automatically when YouTube Data API v3 is
                  connected. Browse our official YouTube Shorts and Instagram Reels directly right
                  now.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={`${socialLinks.youtube.replace(/\/+$/, '')}/shorts`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold min-h-[40px]"
              >
                <span>YouTube Shorts</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#111932] hover:bg-[#19264B] border border-slate-700 text-xs font-semibold text-slate-200 min-h-[40px]"
              >
                <span>Instagram Reels</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}
      </section>

      {/* Policy-Compliant AdSense Container (Strictly hidden until approved & enabled) */}
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <AdSenseUnit slotKey="homepageBanner" hasSubstantialContent={publishedArticles.length > 0} />
      </div>

      {/* 6. GAMING NEWS */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-12 border-t border-slate-800/70">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-white">
              Original Guides &amp; Gaming News
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              In-depth sensitivity blueprints, Android optimization analyses, and squad playbooks.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/news')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap"
          >
            <span>All Articles</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {publishedArticles.map((article) => (
            <article
              key={article.id}
              className="rounded-2xl overflow-hidden bg-[#0B1020] border border-slate-800 flex flex-col sm:flex-row group"
            >
              <div className="sm:w-44 h-44 sm:h-auto shrink-0 overflow-hidden">
                <MediaImage
                  src={article.featuredImage}
                  alt={article.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                    <span className="text-blue-300">{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.publishedAt}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{article.readingTimeMinutes} min read</span>
                  </div>
                  <h3 className="text-base font-display font-bold text-white mt-1.5 leading-snug">
                    <a
                      href={`/news/${article.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/news/${article.slug}`);
                      }}
                      className="hover:text-blue-300 transition-colors"
                    >
                      {article.title}
                    </a>
                  </h3>
                  <p className="text-xs text-slate-400 mt-2 line-clamp-2">{article.excerpt}</p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/news/${article.slug}`)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300 self-start"
                >
                  <span>Read Full Article</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 7. UPCOMING TOURNAMENTS */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-12 border-t border-slate-800/70">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-white">
              Upcoming Tournaments
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Transparent rules, verified registrations, and dedicated game brackets.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/tournaments')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap"
          >
            <span>View All Tournaments</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {featuredTournaments.map((t) => (
            <div
              key={t.id}
              className="rounded-2xl bg-[#0B1020] border border-slate-800 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="text-xs text-slate-400">
                  <span className="text-violet-300 font-semibold">{t.format}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{t.startDate}</span>
                </div>
                <h3 className="text-base font-display font-bold text-white leading-snug">
                  {t.title}
                </h3>
                <div className="text-xs text-slate-400 tabular-nums">
                  {t.entryFeeInr === 0 ? 'Free Entry' : formatInr(t.entryFeeInr)} · Slots:{' '}
                  {t.registeredCount}/{t.maxParticipants}
                </div>
                <div className="text-xs text-emerald-300">Reward: {t.prizePool}</div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/tournaments')}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors min-h-[40px]"
              >
                Details &amp; Register
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 8. GAMING COMMUNITY POSTS */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-12 border-t border-slate-800/70">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-white">
              Gaming Community Posts
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Loadouts, HUD blueprints, and squad discussions shared by Nur PlayZ gamers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/community')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap"
          >
            <span>Open Community Feed</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {activeCommunityPosts.map((post) => (
            <article
              key={post.id}
              className="rounded-2xl bg-[#0B1020] border border-slate-800 p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-white">{post.authorName}</div>
                    <div className="text-[11px] text-blue-300">{post.gameSlug}</div>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-4">
                  {post.content}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-3 tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 text-rose-400" />
                    {post.likesCount}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageCircle className="w-3.5 h-3.5 text-blue-400" />
                    {post.commentsCount}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/community')}
                  className="text-blue-400 hover:text-blue-300 font-medium"
                >
                  Join Thread →
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 9. SOCIAL MEDIA CONNECTION SECTION */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-12 border-t border-slate-800/70">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-white">
              Connect With Nur PlayZ
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Subscribe, follow, and join our official community channels across all 5 platforms.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleShareSite}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F162B] hover:bg-[#182342] border border-slate-800 text-xs font-semibold text-slate-200"
            >
              <Share2 className="w-3.5 h-3.5 text-blue-400" />
              <span>Share Site</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/social')}
              className="inline-flex items-center gap-1 text-sm font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap"
            >
              <span>Full Social Hub</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {socialCards.map((card) => (
            <div
              key={card.key}
              className={`rounded-2xl bg-[#0B1020] border border-slate-800 ${card.accentBorderClass} p-5 flex flex-col justify-between gap-4 transition-colors`}
            >
              <div className="space-y-3">
                <div
                  className={`w-11 h-11 rounded-xl ${card.iconBgClass} ${card.iconTextClass} flex items-center justify-center`}
                >
                  <PlatformBrandIcon platform={card.key} className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-display font-bold text-white">{card.name}</h3>
                  <div className="text-[11px] text-slate-400 font-mono mt-0.5">{card.handle}</div>
                </div>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {card.description}
                </p>
              </div>
              {isSafeHttpUrl(card.url) && (
                <a
                  href={card.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold transition-colors min-h-[40px] ${card.buttonClass}`}
                >
                  <span>{card.ctaLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 10. DONATION AND PREMIUM SUPPORT */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-12 border-t border-slate-800/70">
        <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 md:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <ShieldCheck className="w-7 h-7 text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-emerald-300">
                Support Independent Indian Gaming
              </div>
              <h2 className="text-xl md:text-2xl font-display font-bold text-white">
                Donation &amp; Premium Community Support
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
                Nur PlayZ is an independent fan community—never selling stolen accounts, game
                currencies, or unauthorized APKs. Support our original guides, live streams, and
                free tournaments via optional Premium Membership or voluntary donations.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/premium')}
              className="px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold whitespace-nowrap min-h-[44px]"
            >
              Explore Premium
            </button>
            <button
              type="button"
              onClick={() => navigate('/donate')}
              className="px-5 py-3 rounded-xl bg-[#121B34] hover:bg-[#1A274A] border border-slate-700 text-slate-200 text-xs font-semibold whitespace-nowrap min-h-[44px]"
            >
              Support / Donate
            </button>
          </div>
        </div>
      </section>

      {/* 11. GAMING STORE */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 py-12 border-t border-slate-800/70">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-white">
              Nur PlayZ Gaming Store
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Curated headsets, peripherals, mobile finger sleeves, and official community apparel priced in INR.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/store')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-400 hover:text-blue-300"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Open Gaming Store</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredProducts.map((product) => (
            <article
              key={product.id}
              className="rounded-2xl overflow-hidden bg-[#0B1020] border border-slate-800 flex flex-col justify-between"
            >
              <div className="h-48 overflow-hidden">
                <MediaImage src={product.imageUrl} alt={product.name} />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="text-xs text-slate-400">{product.category}</div>
                  <h3 className="text-base font-display font-bold text-white mt-1 line-clamp-2">
                    {product.name}
                  </h3>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-lg font-display font-bold text-emerald-400 tabular-nums">
                    {formatInr(product.priceInr)}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('/store')}
                    className="px-3.5 py-2 rounded-xl bg-[#121B34] hover:bg-blue-600 text-xs font-medium text-white transition-colors"
                  >
                    View Item
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
