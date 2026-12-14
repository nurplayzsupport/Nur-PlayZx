import React from 'react';
import type { LivePlatform, SocialLinksConfig } from '../types/nurplayz';

export type SocialPlatformKey = 'youtube' | 'facebook' | 'instagram' | 'kick' | 'discord';

export function PlatformBrandIcon({
  platform,
  className = 'w-5 h-5',
}: {
  platform: SocialPlatformKey;
  className?: string;
}) {
  switch (platform) {
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M23.5 6.2a3.01 3.01 0 0 0-2.12-2.13C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.52A3.01 3.01 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3.01 3.01 0 0 0 2.12 2.13c1.88.52 9.38.52 9.38.52s7.5 0 9.38-.52a3.01 3.01 0 0 0 2.12-2.13A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.27 3.6-6.27 3.6Z" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.7 4.53-4.7 1.31 0 2.68.24 2.68.24v2.96h-1.51c-1.49 0-1.95.93-1.95 1.89v2.27h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07Z" />
        </svg>
      );
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.22.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.05.41 2.22.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.22-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.05.36-2.22.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.22-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.05-.41-2.22-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.22.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.05-.36 2.22-.41 1.27-.06 1.65-.07 4.85-.07ZM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63c-.79.31-1.46.72-2.12 1.38A5.87 5.87 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.31.79.72 1.46 1.38 2.12.66.66 1.33 1.07 2.12 1.38.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56.79-.31 1.46-.72 2.12-1.38.66-.66 1.07-1.33 1.38-2.12.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.87 5.87 0 0 0-1.38-2.12A5.87 5.87 0 0 0 19.86.63c-.76-.3-1.64-.5-2.91-.56C15.67.01 15.26 0 12 0Zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm7.85-10.41a1.44 1.44 0 1 1-2.88 0 1.44 1.44 0 0 1 2.88 0Z" />
        </svg>
      );
    case 'kick':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M3 2h6v6h2V6h2V4h8v6h-2v2h-2v2h2v2h2v6h-8v-2h-2v-2H9v4H3V2Z" />
        </svg>
      );
    case 'discord':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M20.32 4.37a19.8 19.8 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.45.87-.61 1.26a18.27 18.27 0 0 0-5.48 0 12.64 12.64 0 0 0-.62-1.26.08.08 0 0 0-.08-.04A19.74 19.74 0 0 0 3.67 4.37a.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.22-2a.08.08 0 0 0-.04-.11 13.1 13.1 0 0 1-1.87-.9.08.08 0 0 1-.01-.12c.13-.09.25-.19.37-.29a.08.08 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.06 0a.08.08 0 0 1 .08.01c.12.1.24.2.37.29a.08.08 0 0 1-.01.13c-.6.35-1.22.65-1.87.89a.08.08 0 0 0-.04.11c.36.7.77 1.37 1.22 2a.08.08 0 0 0 .08.03 19.84 19.84 0 0 0 6-3.03.08.08 0 0 0 .03-.06c.5-5.18-.84-9.67-3.55-13.66a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.96 2.42-2.16 2.42Zm7.97 0c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42Z" />
        </svg>
      );
  }
}

export interface SocialPlatformCardMeta {
  key: SocialPlatformKey;
  name: string;
  handle: string;
  url: string;
  ctaLabel: string;
  description: string;
  iconBgClass: string;
  iconTextClass: string;
  buttonClass: string;
  accentBorderClass: string;
}

export function getSocialPlatformCards(links: SocialLinksConfig): SocialPlatformCardMeta[] {
  return [
    {
      key: 'youtube',
      name: 'YouTube',
      handle: '@NurPlayZx',
      url: links.youtube,
      ctaLabel: 'Subscribe',
      description:
        'Full gameplay highlights, Free Fire India & MAX sensitivity breakdowns, Shorts, and weekend live custom room streams.',
      iconBgClass: 'bg-red-500/15',
      iconTextClass: 'text-red-400',
      buttonClass: 'bg-red-600 hover:bg-red-500 text-white',
      accentBorderClass: 'hover:border-red-500/50',
    },
    {
      key: 'facebook',
      name: 'Facebook',
      handle: 'fb.com/NurPlayZx',
      url: links.facebook,
      ctaLabel: 'Follow',
      description:
        'Live gaming broadcasts, Gangstar Mirage City streams, community clips, and tournament announcements.',
      iconBgClass: 'bg-blue-500/15',
      iconTextClass: 'text-blue-400',
      buttonClass: 'bg-blue-600 hover:bg-blue-500 text-white',
      accentBorderClass: 'hover:border-blue-500/50',
    },
    {
      key: 'instagram',
      name: 'Instagram',
      handle: '@nurplayzx',
      url: links.instagram,
      ctaLabel: 'Follow',
      description:
        'Daily Reels, custom HUD snapshots, tournament winner spotlights, and interactive Instagram Live Q&A sessions.',
      iconBgClass: 'bg-pink-500/15',
      iconTextClass: 'text-pink-400',
      buttonClass: 'bg-gradient-to-r from-pink-600 to-violet-600 hover:from-pink-500 hover:to-violet-500 text-white',
      accentBorderClass: 'hover:border-pink-500/50',
    },
    {
      key: 'kick',
      name: 'Kick',
      handle: 'kick.com/nurplayzx',
      url: links.kick,
      ctaLabel: 'Follow',
      description:
        'Unfiltered late-night ranked push sessions, viewer squad lobbies, and ultra-low-latency live streams.',
      iconBgClass: 'bg-emerald-500/15',
      iconTextClass: 'text-emerald-400',
      buttonClass: 'bg-emerald-600 hover:bg-emerald-500 text-white',
      accentBorderClass: 'hover:border-emerald-500/50',
    },
    {
      key: 'discord',
      name: 'Discord',
      handle: 'Nur PlayZ Server',
      url: links.discord,
      ctaLabel: 'Join Community',
      description:
        'Squad finder voice rooms, custom room ID drops, tournament check-ins, live stream alerts, and community chat.',
      iconBgClass: 'bg-indigo-500/15',
      iconTextClass: 'text-indigo-400',
      buttonClass: 'bg-indigo-600 hover:bg-indigo-500 text-white',
      accentBorderClass: 'hover:border-indigo-500/50',
    },
  ];
}

export const LIVE_PLATFORM_META: Record<
  LivePlatform,
  { label: string; shortLabel: string; accentClass: string; buttonClass: string }
> = {
  youtube: {
    label: 'YouTube Live',
    shortLabel: 'YouTube',
    accentClass: 'text-red-400',
    buttonClass: 'bg-red-600 hover:bg-red-500 text-white',
  },
  facebook: {
    label: 'Facebook Live',
    shortLabel: 'Facebook',
    accentClass: 'text-blue-400',
    buttonClass: 'bg-blue-600 hover:bg-blue-500 text-white',
  },
  kick: {
    label: 'Kick Live',
    shortLabel: 'Kick',
    accentClass: 'text-emerald-400',
    buttonClass: 'bg-emerald-600 hover:bg-emerald-500 text-white',
  },
  instagram: {
    label: 'Instagram Live',
    shortLabel: 'Instagram',
    accentClass: 'text-pink-400',
    buttonClass: 'bg-gradient-to-r from-pink-600 to-violet-600 hover:from-pink-500 hover:to-violet-500 text-white',
  },
};
