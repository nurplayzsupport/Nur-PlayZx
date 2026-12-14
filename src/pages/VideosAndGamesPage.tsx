import React, { useEffect, useRef, useState } from 'react';
import {
  Crosshair,
  ExternalLink,
  Film,
  PlaySquare,
  RefreshCw,
  RotateCcw,
  Timer,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MediaImage } from '../components/MediaImage';
import { isSafeHttpUrl } from '../utils/nurPlayzLogic';

export function VideosPage({ mode }: { mode: 'videos' | 'shorts' }) {
  const { youtubeState, socialLinks, isAdmin, triggerYouTubeSync, navigate } = useApp();
  const [syncing, setSyncing] = useState(false);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);

  const items = mode === 'shorts' ? youtubeState.shorts : youtubeState.videos;

  const handleSync = async () => {
    setSyncing(true);
    try {
      await triggerYouTubeSync();
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="text-xs text-slate-400">
            Home <span aria-hidden="true">/</span> {mode === 'shorts' ? 'Reels & Shorts' : 'Videos'}
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-white flex items-center gap-3">
            {mode === 'shorts' ? (
              <Film className="w-7 h-7 text-violet-400" />
            ) : (
              <PlaySquare className="w-7 h-7 text-rose-400" />
            )}
            <span>{mode === 'shorts' ? 'Nur PlayZ Reels & Shorts' : 'Nur PlayZ YouTube Videos'}</span>
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            Powered by the official YouTube Data API v3. Embedded players strictly follow YouTube
            policies with zero overlaid advertisements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isSafeHttpUrl(socialLinks.youtube) && (
            <a
              href={socialLinks.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold"
            >
              <span>Subscribe on YouTube</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={handleSync}
              disabled={syncing}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#111932] hover:bg-[#19254A] border border-slate-700 text-white text-xs font-semibold"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Syncing...' : 'Sync YouTube Now'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate('/videos')}
          className={`px-4 py-2 rounded-xl text-xs font-medium ${
            mode === 'videos'
              ? 'bg-blue-600 text-white'
              : 'bg-[#0D1426] border border-slate-800 text-slate-300'
          }`}
        >
          Full Gameplay Videos ({youtubeState.videos.length})
        </button>
        <button
          type="button"
          onClick={() => navigate('/shorts')}
          className={`px-4 py-2 rounded-xl text-xs font-medium ${
            mode === 'shorts'
              ? 'bg-violet-600 text-white'
              : 'bg-[#0D1426] border border-slate-800 text-slate-300'
          }`}
        >
          Reels &amp; Shorts ({youtubeState.shorts.length})
        </button>
      </div>

      {/* Active Legitimate YouTube Embed Modal/Player */}
      {selectedVideoId && (
        <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Official YouTube Embed Player</span>
            <button
              type="button"
              onClick={() => setSelectedVideoId(null)}
              className="text-xs text-slate-300 hover:text-white"
            >
              Close Player
            </button>
          </div>
          <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
            <iframe
              title="Nur PlayZ YouTube Video Player"
              src={`https://www.youtube-nocookie.com/embed/${selectedVideoId}`}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}

      {/* Honest Unconfigured State vs Real Synced Grid */}
      {!youtubeState.configured || items.length === 0 ? (
        <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-8 space-y-4">
          <h2 className="text-lg font-display font-bold text-white">
            {!youtubeState.configured
              ? 'YouTube Data API Setup Required'
              : `No ${mode === 'shorts' ? 'Shorts' : 'Videos'} Synced Yet`}
          </h2>
          <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
            Nur PlayZ never invents fake video IDs or displays placeholder YouTube streams. To
            automatically synchronize your real published videos and Shorts:
          </p>
          <ol className="list-decimal list-inside space-y-2 text-xs text-slate-300">
            <li>
              Enable <strong>YouTube Data API v3</strong> in Google Cloud Console (free daily quota).
            </li>
            <li>
              Add <code className="text-blue-300">YOUTUBE_API_KEY</code> and{' '}
              <code className="text-blue-300">YOUTUBE_CHANNEL_ID</code> (starts with{' '}
              <code>UC...</code>) to server environment secrets.
            </li>
            <li>
              Trigger a sync in <strong>Admin Dashboard → YouTube Sync</strong> (automatic background
              sync runs every 6 hours once configured).
            </li>
          </ol>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
            >
              Configure in Admin Dashboard
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`grid gap-6 ${
            mode === 'shorts'
              ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
              : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {items.map((video) => (
            <article
              key={video.id}
              className="rounded-2xl overflow-hidden bg-[#0B1020] border border-slate-800 flex flex-col justify-between"
            >
              <button
                type="button"
                onClick={() => setSelectedVideoId(video.id)}
                className={`block w-full overflow-hidden relative group ${
                  mode === 'shorts' ? 'aspect-[9/14]' : 'aspect-video'
                }`}
              >
                <MediaImage
                  src={video.thumbnail}
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform"
                />
              </button>
              <div className="p-4 space-y-2">
                <div className="text-[11px] text-slate-400">
                  {video.category} · {video.publishedAt.slice(0, 10)}
                </div>
                <h2 className="text-sm font-display font-bold text-white line-clamp-2">
                  {video.title}
                </h2>
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedVideoId(video.id)}
                    className="text-xs font-medium text-blue-400 hover:text-blue-300"
                  >
                    Play Embed
                  </button>
                  <a
                    href={video.watchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
                  >
                    <span>YouTube</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Playable browser mini-games tailored for mobile & desktop gamers (Aim Reflex Trainer + Reaction Timer)
 * Scores persist safely in localStorage.
 */
export function OnlineGamesPage() {
  // Mini-Game 1: Aim & Drag Reflex Trainer (20s rounds)
  const [aimRunning, setAimRunning] = useState(false);
  const [aimTimeLeft, setAimTimeLeft] = useState(20);
  const [aimScore, setAimScore] = useState(0);
  const [aimBest, setAimBest] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('nurplayz_aim_best') || 0);
    } catch {
      return 0;
    }
  });
  const [targetPos, setTargetPos] = useState({ x: 50, y: 50 });

  // Mini-Game 2: Esports Reaction Speed Test (ms)
  const [reactPhase, setReactPhase] = useState<'idle' | 'waiting' | 'go' | 'result' | 'early'>('idle');
  const [reactMs, setReactMs] = useState<number | null>(null);
  const [reactBest, setReactBest] = useState<number | null>(() => {
    try {
      const v = localStorage.getItem('nurplayz_react_best');
      return v ? Number(v) : null;
    } catch {
      return null;
    }
  });
  const goTimestampRef = useRef<number>(0);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (!aimRunning) return;
    if (aimTimeLeft <= 0) {
      setAimRunning(false);
      setAimBest((prev) => {
        const next = Math.max(prev, aimScore);
        try {
          localStorage.setItem('nurplayz_aim_best', String(next));
        } catch {
          // Ignore
        }
        return next;
      });
      return;
    }
    const id = window.setTimeout(() => setAimTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(id);
  }, [aimRunning, aimTimeLeft, aimScore]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  const startAimTrainer = () => {
    setAimScore(0);
    setAimTimeLeft(20);
    setTargetPos({ x: 20 + Math.random() * 60, y: 20 + Math.random() * 60 });
    setAimRunning(true);
  };

  const hitTarget = () => {
    if (!aimRunning) return;
    setAimScore((s) => s + 1);
    setTargetPos({ x: 12 + Math.random() * 76, y: 15 + Math.random() * 70 });
  };

  const handleReactClick = () => {
    if (reactPhase === 'idle' || reactPhase === 'result' || reactPhase === 'early') {
      setReactPhase('waiting');
      setReactMs(null);
      const delay = 1400 + Math.random() * 2200;
      timeoutRef.current = window.setTimeout(() => {
        goTimestampRef.current = performance.now();
        setReactPhase('go');
      }, delay);
    } else if (reactPhase === 'waiting') {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
      setReactPhase('early');
    } else if (reactPhase === 'go') {
      const elapsed = Math.round(performance.now() - goTimestampRef.current);
      setReactMs(elapsed);
      setReactPhase('result');
      setReactBest((prev) => {
        const next = prev === null ? elapsed : Math.min(prev, elapsed);
        try {
          localStorage.setItem('nurplayz_react_best', String(next));
        } catch {
          // Ignore
        }
        return next;
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <div className="text-xs text-slate-400">
          Home <span aria-hidden="true">/</span> Online Games
        </div>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-white">
          Esports Warmup &amp; Online Mini-Games
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl">
          Sharpen your touchscreen aim speed and tournament reaction reflexes directly in your
          browser—zero downloads required, local best scores saved automatically.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mini-Game 1: Aim Reflex Arena */}
        <section className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-display font-bold text-white flex items-center gap-2">
                <Crosshair className="w-5 h-5 text-blue-400" />
                <span>Headshot Reflex Trainer</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Tap targets as fast as possible in 20 seconds.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
              <span>Score: <strong className="text-white">{aimScore}</strong></span>
              <span>Time: <strong className="text-blue-400">{aimTimeLeft}s</strong></span>
              <span>Best: <strong className="text-emerald-400">{aimBest}</strong></span>
            </div>
          </div>

          <div
            data-testid="aim-trainer-arena"
            className="relative h-72 rounded-xl bg-[#060913] border border-slate-800 overflow-hidden select-none"
          >
            {aimRunning ? (
              <button
                type="button"
                onClick={hitTarget}
                aria-label="Hit reflex target"
                style={{ left: `${targetPos.x}%`, top: `${targetPos.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-blue-600 hover:bg-blue-500 border-2 border-white/80 flex items-center justify-center shadow-lg active:scale-90 transition-transform"
              >
                <Crosshair className="w-5 h-5 text-white" />
              </button>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3">
                <p className="text-sm text-slate-300">
                  {aimScore > 0
                    ? `Round complete! You hit ${aimScore} targets.`
                    : 'Warm up your thumb accuracy before Ranked or Custom Rooms.'}
                </p>
                <button
                  type="button"
                  onClick={startAimTrainer}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
                >
                  <Zap className="w-4 h-4" />
                  <span>{aimScore > 0 ? 'Play Again' : 'Start 20s Warmup'}</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Mini-Game 2: Pro Reaction Timer */}
        <section className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-display font-bold text-white flex items-center gap-2">
                <Timer className="w-5 h-5 text-emerald-400" />
                <span>Gloo-Wall Reaction Speed Test</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Tap immediately when the arena turns emerald green.
              </p>
            </div>
            <div className="text-xs font-mono tabular-nums text-slate-300">
              Best: <strong className="text-emerald-400">{reactBest ? `${reactBest} ms` : '—'}</strong>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReactClick}
            className={`h-72 w-full rounded-xl border flex flex-col items-center justify-center p-6 text-center transition-colors ${
              reactPhase === 'waiting'
                ? 'bg-rose-950/70 border-rose-500/40 text-rose-100'
                : reactPhase === 'go'
                ? 'bg-emerald-600 border-emerald-400 text-white'
                : 'bg-[#060913] border-slate-800 hover:border-blue-500/50 text-slate-100'
            }`}
          >
            {reactPhase === 'idle' && (
              <>
                <span className="text-lg font-display font-bold">Tap to Start Reaction Test</span>
                <span className="text-xs text-slate-400 mt-1">
                  Measure your click/tap latency in milliseconds
                </span>
              </>
            )}
            {reactPhase === 'waiting' && (
              <>
                <span className="text-lg font-display font-bold">Hold steady... wait for green</span>
                <span className="text-xs text-rose-200/80 mt-1">Do not tap early</span>
              </>
            )}
            {reactPhase === 'go' && (
              <span className="text-2xl font-display font-bold">TAP NOW!</span>
            )}
            {reactPhase === 'early' && (
              <>
                <span className="text-lg font-display font-bold text-amber-300">Too Early!</span>
                <span className="text-xs text-slate-400 mt-1 inline-flex items-center gap-1">
                  <RotateCcw className="w-3.5 h-3.5" /> Tap anywhere to retry
                </span>
              </>
            )}
            {reactPhase === 'result' && (
              <>
                <span className="text-4xl font-display font-bold font-mono tabular-nums text-emerald-400">
                  {reactMs} ms
                </span>
                <span className="text-xs text-slate-300 mt-2">Tap anywhere to test again</span>
              </>
            )}
          </button>
        </section>
      </div>
    </div>
  );
}
