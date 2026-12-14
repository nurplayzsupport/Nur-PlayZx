import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import type { AdSenseConfig } from '../types/nurplayz';
import { canRenderAdSenseSlot } from '../utils/nurPlayzLogic';

interface AdSenseUnitProps {
  slotKey: keyof AdSenseConfig['slots'];
  hasSubstantialContent?: boolean;
  label?: string;
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

/**
 * Policy-compliant Google AdSense container.
 * - Never renders fake advertisements.
 * - Never loads Google AdSense scripts until approvedAndEnabled is true and publisher/slot IDs are valid.
 * - Strictly blocked on login, admin, checkout, donation, and thin/empty pages.
 */
export function AdSenseUnit({
  slotKey,
  hasSubstantialContent = true,
  label = 'Advertisement',
  className = '',
}: AdSenseUnitProps) {
  const { adsenseConfig, route, isAdmin } = useApp();
  const pushedRef = useRef(false);

  const permitted = canRenderAdSenseSlot({
    route,
    slotKey,
    config: adsenseConfig,
    hasSubstantialContent,
  });

  useEffect(() => {
    if (!permitted || pushedRef.current) return;
    const pubId = adsenseConfig.publisherId.trim();
    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[data-nurplayz-adsense="${pubId}"]`
    );

    if (!existingScript) {
      const script = document.createElement('script');
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.dataset.nurplayzAdsense = pubId;
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(pubId)}`;
      document.head.appendChild(script);
    }

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {
      // Ignore if script not ready yet
    }
  }, [permitted, adsenseConfig.publisherId]);

  // Never show fake ads to visitors before Google AdSense approval
  if (!permitted) {
    if (!isAdmin) return null;
    return (
      <aside
        aria-label={`Admin preview: ${slotKey} AdSense container`}
        className={`my-6 rounded-xl border border-dashed border-slate-800 bg-[#0B1020]/70 px-4 py-3 text-xs text-slate-400 ${className}`}
      >
        <span className="text-slate-300 font-medium">Admin AdSense Slot ({slotKey})</span>
        <span className="mx-2 text-slate-600">·</span>
        <span>Hidden for visitors until approved &amp; enabled in Admin Dashboard.</span>
      </aside>
    );
  }

  const slot = adsenseConfig.slots[slotKey];

  return (
    <aside
      aria-label={label}
      className={`my-8 py-3 border-y border-slate-800/70 text-center overflow-hidden ${className}`}
    >
      <div className="text-[11px] text-slate-500 mb-2">{label}</div>
      <ins
        className="adsbygoogle block"
        style={{ display: 'block', minHeight: '90px' }}
        data-ad-client={adsenseConfig.publisherId.trim()}
        data-ad-slot={slot.slotId.trim()}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
