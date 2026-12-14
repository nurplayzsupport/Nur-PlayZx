import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Gamepad2,
  MessageSquare,
  Newspaper,
  ShieldAlert,
  Trophy,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MediaImage } from '../components/MediaImage';
import { AdSenseUnit } from '../components/AdSenseUnit';
import {
  filterArticlesByGame,
  filterTournamentsByGame,
  formatInr,
  isSafeHttpUrl,
} from '../utils/nurPlayzLogic';

export function GamesPage({ gameSlug }: { gameSlug?: string }) {
  const { games, articles, tournaments, posts, navigate } = useApp();

  // Directory view: /games
  if (!gameSlug) {
    return (
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 space-y-8">
        <div className="space-y-2">
          <div className="text-xs text-slate-400">
            Home <span aria-hidden="true">/</span> Games
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-white">
            Nur PlayZ Game Hubs
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            Every game maintains its own independent hub with dedicated guides, tips, tournaments,
            reviews, and community discussions—manageable from the Admin Dashboard.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {games.map((game) => {
            const gameArticleCount = filterArticlesByGame(articles, game.slug).length;
            const gameTournCount = filterTournamentsByGame(tournaments, game.slug).length;
            return (
              <article
                key={game.id}
                className="rounded-2xl overflow-hidden bg-[#0B1020] border border-slate-800 flex flex-col justify-between group"
              >
                <div className="h-52 overflow-hidden relative">
                  <MediaImage
                    src={game.bannerUrl}
                    alt={game.name}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020] via-black/25 to-transparent" />
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="text-xs text-slate-400">
                      {game.genre} <span aria-hidden="true">·</span> {game.platform}
                    </div>
                    <h2 className="text-xl font-display font-bold text-white">{game.name}</h2>
                    <p className="text-sm text-slate-400 leading-relaxed line-clamp-3">
                      {game.description}
                    </p>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-slate-800/80">
                    <div className="flex items-center justify-between text-xs text-slate-400 tabular-nums">
                      <span>{gameArticleCount} Guides &amp; News</span>
                      <span>{gameTournCount} Tournaments</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/games/${game.slug}`)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors"
                    >
                      <span>Enter {game.name} Hub</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  // Dedicated Individual Game Hub View: /games/:slug
  const game = games.find((g) => g.slug === gameSlug);
  if (!game) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <Gamepad2 className="w-12 h-12 text-slate-500 mx-auto" />
        <h1 className="text-2xl font-display font-bold text-white">Game Hub Not Found</h1>
        <p className="text-sm text-slate-400">
          This game hub has not been published yet. Browse all active hubs below.
        </p>
        <button
          type="button"
          onClick={() => navigate('/games')}
          className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium"
        >
          Back to Game Hubs
        </button>
      </div>
    );
  }

  // Strict game-specific isolation by default
  const gameArticles = filterArticlesByGame(articles, game.slug);
  const gameTournaments = filterTournamentsByGame(tournaments, game.slug);
  const gamePosts = posts.filter((p) => p.status === 'active' && p.gameSlug === game.slug);

  return (
    <div className="w-full">
      {/* Game Hub Hero Banner */}
      <section className="relative border-b border-slate-800 overflow-hidden">
        <div className="absolute inset-0">
          <MediaImage src={game.bannerUrl} alt={game.name} className="w-full h-full object-cover opacity-35" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060811] via-[#060811]/75 to-[#060811]/45" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-5">
          <button
            type="button"
            onClick={() => navigate('/games')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Game Hubs</span>
          </button>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="text-xs text-blue-300 font-medium">
                {game.genre} <span aria-hidden="true">·</span> {game.platform}
              </div>
              <h1 className="text-3xl md:text-5xl font-display font-bold text-white">
                {game.name} Hub
              </h1>
              <p className="text-sm md:text-base text-slate-300 leading-relaxed">
                {game.description}
              </p>
            </div>

            {isSafeHttpUrl(game.officialDownloadUrl) && (
              <a
                href={game.officialDownloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold whitespace-nowrap shrink-0 self-start lg:self-end"
              >
                <span>{game.officialDownloadLabel}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>

          {/* Independent Fan Community Disclaimer */}
          <div className="rounded-xl bg-[#0B1020]/90 border border-slate-800 px-4 py-3 flex items-start gap-2.5 text-xs text-slate-400">
            <ShieldAlert className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
            <span>{game.publisherNote}</span>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 space-y-12">
        {/* Switcher to jump between Game Hubs quickly */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {games.map((g) => (
            <button
              key={g.slug}
              type="button"
              onClick={() => navigate(`/games/${g.slug}`)}
              className={`px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                g.slug === game.slug
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#0D1426] border border-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              {g.name}
            </button>
          ))}
        </div>

        {/* Dedicated Tournaments for THIS Game Only */}
        <section className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Trophy className="w-5 h-5 text-violet-400" />
              <h2 className="text-2xl font-display font-bold text-white">
                {game.name} Tournaments
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/tournaments')}
              className="text-xs font-medium text-blue-400 hover:text-blue-300"
            >
              Open Full Tournament Center
            </button>
          </div>

          {gameTournaments.length === 0 ? (
            <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 text-sm text-slate-400">
              No tournaments scheduled for {game.name} yet. Admins can publish one from the Admin Dashboard.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {gameTournaments.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl bg-[#0B1020] border border-slate-800 p-5 space-y-3"
                >
                  <div className="text-xs text-slate-400">
                    <span className="text-violet-300">{t.format}</span>
                    <span className="mx-1.5">·</span>
                    <span>{t.startDate}</span>
                    <span className="mx-1.5">·</span>
                    <span>{t.entryFeeInr === 0 ? 'Free Entry' : formatInr(t.entryFeeInr)}</span>
                  </div>
                  <h3 className="text-lg font-display font-bold text-white">{t.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{t.description}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                    <span className="text-xs text-slate-300 tabular-nums">
                      Registered: {t.registeredCount}/{t.maxParticipants}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('/tournaments')}
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
                    >
                      Register &amp; Rules
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* AdSense Slot for Guide Pages (strictly hidden until approved) */}
        <AdSenseUnit slotKey="guideTop" hasSubstantialContent={gameArticles.length > 0} />

        {/* Dedicated News, Guides & Tips for THIS Game Only */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex items-center gap-2.5">
              <Newspaper className="w-5 h-5 text-blue-400" />
              <h2 className="text-2xl font-display font-bold text-white">
                {game.name} Guides, News &amp; Updates
              </h2>
            </div>

            {gameArticles.length === 0 ? (
              <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 text-sm text-slate-400">
                No original guides published for {game.name} yet.
              </div>
            ) : (
              <div className="space-y-4">
                {gameArticles.map((article) => (
                  <article
                    key={article.id}
                    className="rounded-2xl bg-[#0B1020] border border-slate-800 p-5 flex flex-col sm:flex-row gap-4"
                  >
                    <div className="sm:w-40 h-32 rounded-xl overflow-hidden shrink-0">
                      <MediaImage src={article.featuredImage} alt={article.title} />
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="text-xs text-slate-400">
                        <span className="text-blue-300">{article.category}</span>
                        <span className="mx-1.5">·</span>
                        <span>{article.publishedAt}</span>
                        <span className="mx-1.5">·</span>
                        <span>{article.readingTimeMinutes} min read</span>
                      </div>
                      <h3 className="text-lg font-display font-bold text-white">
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
                      <p className="text-xs text-slate-400 leading-relaxed">{article.excerpt}</p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Right Rail: Tips, Review & Game Discussions */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-5 space-y-4">
              <h3 className="text-base font-display font-bold text-white">
                {game.name} Pro Tips &amp; Tricks
              </h3>
              <ul className="space-y-3 text-xs text-slate-300 leading-relaxed">
                {game.tips.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-5 space-y-2.5">
              <div className="text-xs text-blue-300 font-medium">{game.reviewScore}</div>
              <h3 className="text-base font-display font-bold text-white">Editorial Overview</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{game.reviewSummary}</p>
            </div>

            <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-display font-bold text-white flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-blue-400" />
                  <span>{game.name} Discussions</span>
                </h3>
                <button
                  type="button"
                  onClick={() => navigate('/community')}
                  className="text-xs text-blue-400 hover:text-blue-300"
                >
                  Post
                </button>
              </div>
              {gamePosts.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Be the first to start a {game.name} thread in the Community Hub.
                </p>
              ) : (
                <div className="space-y-3">
                  {gamePosts.slice(0, 3).map((post) => (
                    <div key={post.id} className="text-xs border-t border-slate-800/80 pt-3">
                      <div className="font-semibold text-slate-200">{post.authorName}</div>
                      <p className="text-slate-400 mt-1 line-clamp-3">{post.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
}
