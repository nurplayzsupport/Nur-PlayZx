import React, { useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Film,
  PlaySquare,
  Radio,
  Share2,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BRAND_LOGO_URL } from '../data/seedData';
import { MediaImage } from '../components/MediaImage';
import { getSocialPlatformCards, PlatformBrandIcon } from '../components/SocialIcons';
import { isSafeHttpUrl } from '../utils/nurPlayzLogic';

export function SocialHubPage() {
  const { navigate, socialLinks, youtubeState, showToast } = useApp();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const cards = getSocialPlatformCards(socialLinks);

  const copyText = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      showToast(`${label} copied to clipboard.`, 'success');
      window.setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? null : curr));
      }, 2200);
    } catch {
      showToast(`Link: ${text}`, 'info');
    }
  };

  const shareWebsite = async () => {
    const siteUrl = window.location.origin;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Nur PlayZ — Your Gaming Universe. Your Community.',
          text: 'Join Nur PlayZ for Free Fire India, Free Fire MAX, Gangstar Mirage City guides, live streams, and free community tournaments!',
          url: siteUrl,
        });
        return;
      }
    } catch {
      // Fallback to clipboard
    }
    await copyText('website', siteUrl, 'Nur PlayZ website URL');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-10 space-y-12">
      {/* Page Hero Header */}
      <section className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <img
            src={BRAND_LOGO_URL}
            alt="Nur PlayZ official brand emblem"
            className="w-20 h-20 rounded-full object-cover border-2 border-red-500/80 shrink-0"
          />
          <div className="space-y-2">
            <div className="text-xs text-blue-300 font-medium">
              Official Channels · Nur PlayZ Social Hub
            </div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-white">
              Connect With Nur PlayZ Everywhere
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
              Follow our official accounts across YouTube, Facebook, Instagram, Kick, and Discord
              for live gameplay alerts, custom room codes, Shorts, and community events.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={shareWebsite}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors min-h-[44px]"
          >
            <Share2 className="w-4 h-4" />
            <span>Share Website</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/live')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#111932] hover:bg-[#19264B] border border-slate-700 text-slate-100 text-xs font-semibold transition-colors min-h-[44px]"
          >
            <Radio className="w-4 h-4 text-red-400" />
            <span>Open Live Hub</span>
          </button>
        </div>
      </section>

      {/* Five Official Social Media Cards */}
      <section aria-label="Official Nur PlayZ social accounts" className="space-y-5">
        <div>
          <h2 className="text-2xl font-display font-bold text-white">Official Social Accounts</h2>
          <p className="text-sm text-slate-400 mt-1">
            Subscribe, follow, join the Discord server, or copy any official channel link in one tap.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card) => {
            const validUrl = isSafeHttpUrl(card.url);
            const copied = copiedKey === card.key;
            return (
              <article
                key={card.key}
                className={`rounded-2xl bg-[#0B1020] border border-slate-800 ${card.accentBorderClass} p-6 flex flex-col justify-between gap-5 transition-colors`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-12 h-12 rounded-xl ${card.iconBgClass} ${card.iconTextClass} flex items-center justify-center shrink-0`}
                      >
                        <PlatformBrandIcon platform={card.key} className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-lg font-display font-bold text-white">{card.name}</h3>
                        <div className="text-xs text-slate-400 font-mono">{card.handle}</div>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {card.description}
                  </p>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-slate-800/80">
                  <div className="text-[11px] font-mono text-slate-500 truncate">{card.url}</div>
                  <div className="flex items-center gap-2">
                    {validUrl ? (
                      <a
                        href={card.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold transition-colors min-h-[42px] ${card.buttonClass}`}
                      >
                        <span>{card.ctaLabel}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => navigate('/admin')}
                        className="flex-1 py-2.5 px-4 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold min-h-[42px]"
                      >
                        Configure in Admin
                      </button>
                    )}

                    {validUrl && (
                      <button
                        type="button"
                        onClick={() => copyText(card.key, card.url, `${card.name} link`)}
                        aria-label={`Copy ${card.name} link`}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#111932] hover:bg-[#1A264A] border border-slate-700 text-xs font-medium text-slate-200 min-h-[42px]"
                      >
                        {copied ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                        <span>{copied ? 'Copied' : 'Copy'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Featured Discord Community Invitation */}
      <section className="rounded-2xl overflow-hidden bg-gradient-to-r from-[#111838] via-[#13193A] to-[#0E1730] border border-indigo-500/35 p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center shrink-0">
            <PlatformBrandIcon platform="discord" className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <div className="text-xs font-semibold text-indigo-300">
              Featured Community Headquarters
            </div>
            <h2 className="text-2xl font-display font-bold text-white">
              Join the Official Nur PlayZ Discord Server
            </h2>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              Get instant Free Fire India &amp; Free Fire MAX custom room IDs, find reliable ranked
              teammates, enter weekend squad tournaments, and receive automated stream alerts before
              anyone else.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {isSafeHttpUrl(socialLinks.discord) && (
            <a
              href={socialLinks.discord}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors min-h-[44px]"
            >
              <Users className="w-4 h-4" />
              <span>Join Community</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
          {isSafeHttpUrl(socialLinks.discord) && (
            <button
              type="button"
              onClick={() => copyText('discord-banner', socialLinks.discord, 'Discord invite')}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#0B1020]/80 hover:bg-[#111932] border border-slate-700 text-xs font-semibold text-slate-200 min-h-[44px]"
            >
              <Copy className="w-4 h-4" />
              <span>Copy Invite</span>
            </button>
          )}
        </div>
      </section>

      {/* Social Promotion Banner */}
      <section className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-display font-bold text-white">
            Help Grow the Nur PlayZ Gaming Universe
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            Share Nur PlayZ with your squadmates so more players join our free weekend tournaments,
            sensitivity guides, and multi-platform livestreams.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={shareWebsite}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold min-h-[42px]"
          >
            <Share2 className="w-4 h-4" />
            <span>Share Nur PlayZ</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/community')}
            className="px-4 py-2.5 rounded-xl bg-[#111932] hover:bg-[#19264B] border border-slate-700 text-slate-200 text-xs font-semibold min-h-[42px]"
          >
            Open Community Feed
          </button>
        </div>
      </section>

      {/* YouTube Latest Videos & Shorts Showcase */}
      <section className="space-y-6 pt-2 border-t border-slate-800/80">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-display font-bold text-white">
              YouTube Latest Videos &amp; Shorts
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Official uploads synced from @NurPlayZx via YouTube Data API v3.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/videos')}
              className="text-xs font-semibold text-blue-400 hover:text-blue-300"
            >
              Videos Hub →
            </button>
            <button
              type="button"
              onClick={() => navigate('/shorts')}
              className="text-xs font-semibold text-violet-400 hover:text-violet-300"
            >
              Shorts Hub →
            </button>
          </div>
        </div>

        {youtubeState.videos.length > 0 || youtubeState.shorts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[...youtubeState.videos.slice(0, 3), ...youtubeState.shorts.slice(0, 3)].map(
              (item) => (
                <a
                  key={item.id}
                  href={item.watchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-2xl overflow-hidden bg-[#0B1020] border border-slate-800 hover:border-slate-700 flex flex-col group"
                >
                  <div className="h-44 overflow-hidden">
                    <MediaImage
                      src={item.thumbnail}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform"
                    />
                  </div>
                  <div className="p-4 space-y-1.5">
                    <div className="text-xs text-red-400 font-medium">
                      {item.isShort ? 'YouTube Short' : 'YouTube Video'} · {item.category}
                    </div>
                    <h3 className="text-sm font-display font-bold text-white line-clamp-2 group-hover:text-blue-300">
                      {item.title}
                    </h3>
                  </div>
                </a>
              )
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 space-y-3">
              <div className="flex items-center gap-2.5 text-white font-display font-bold">
                <PlaySquare className="w-5 h-5 text-red-400" />
                <span>Latest Gameplay Videos</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Connect your YouTube Data API key &amp; Channel ID in Admin Dashboard to sync full
                videos automatically—zero fabricated placeholder embeds. Watch directly on our
                official YouTube channel anytime.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <a
                  href={socialLinks.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold"
                >
                  <span>Watch on @NurPlayZx</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => navigate('/videos')}
                  className="px-4 py-2 rounded-xl bg-[#111932] hover:bg-[#19264B] border border-slate-700 text-xs font-semibold text-slate-200"
                >
                  Open Videos Hub
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 space-y-3">
              <div className="flex items-center gap-2.5 text-white font-display font-bold">
                <Film className="w-5 h-5 text-violet-400" />
                <span>Reels &amp; YouTube Shorts</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Quick clutch highlights, headshot drills, and sensitivity showcases appear here
                automatically once YouTube API sync is enabled.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <a
                  href={`${socialLinks.youtube.replace(/\/+$/, '')}/shorts`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold"
                >
                  <span>Browse @NurPlayZx Shorts</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => navigate('/shorts')}
                  className="px-4 py-2 rounded-xl bg-[#111932] hover:bg-[#19264B] border border-slate-700 text-xs font-semibold text-slate-200"
                >
                  Open Shorts Hub
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
