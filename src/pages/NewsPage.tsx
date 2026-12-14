import React, { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, Search, Share2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MediaImage } from '../components/MediaImage';
import { AdSenseUnit } from '../components/AdSenseUnit';
import type { ArticleCategory } from '../types/nurplayz';

const CATEGORIES: Array<'All' | ArticleCategory> = [
  'All',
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
];

export function NewsPage({ articleSlug }: { articleSlug?: string }) {
  const { articles, navigate, showToast } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<'All' | ArticleCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const published = useMemo(() => articles.filter((a) => a.published), [articles]);

  // Article Detail View: /news/:slug
  if (articleSlug) {
    const article = published.find((a) => a.slug === articleSlug);
    if (!article) {
      return (
        <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="text-2xl font-display font-bold text-white">Article Not Found</h1>
          <p className="text-sm text-slate-400">
            This article may have been moved or unpublished.
          </p>
          <button
            type="button"
            onClick={() => navigate('/news')}
            className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium"
          >
            Back to Gaming News
          </button>
        </div>
      );
    }

    const related = published.filter((a) => a.id !== article.id).slice(0, 3);
    const handleShare = async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        showToast('Article link copied to clipboard.', 'success');
      } catch {
        showToast('Copy the URL from your browser address bar to share.', 'info');
      }
    };

    return (
      <article className="max-w-7xl mx-auto px-4 md:px-6 py-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-xs text-slate-400 mb-6 flex items-center gap-2">
          <button type="button" onClick={() => navigate('/')} className="hover:text-white">
            Home
          </button>
          <span aria-hidden="true">/</span>
          <button type="button" onClick={() => navigate('/news')} className="hover:text-white">
            Gaming News
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-slate-300 truncate">{article.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 space-y-6">
            <header className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span className="text-blue-300 font-medium">{article.category}</span>
                <span aria-hidden="true">·</span>
                <span>{article.publishedAt}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{article.readingTimeMinutes} min read</span>
                {article.isSample && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-300">Sample Starter Article</span>
                  </>
                )}
              </div>

              <h1 className="text-3xl md:text-4xl font-display font-bold text-white leading-tight">
                {article.title}
              </h1>

              <p className="text-base text-slate-300 leading-relaxed">{article.excerpt}</p>

              <div className="flex items-center justify-between pt-3 border-t border-slate-800/80">
                <div className="text-xs text-slate-400">
                  By <span className="text-slate-200 font-medium">{article.authorName}</span> ·{' '}
                  {article.authorRole}
                </div>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#10182E] hover:bg-[#172344] border border-slate-800 text-xs text-slate-200"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </button>
              </div>
            </header>

            <div className="aspect-[16/9] rounded-2xl overflow-hidden border border-slate-800">
              <MediaImage src={article.featuredImage} alt={article.title} loading="eager" />
            </div>

            {/* Policy-compliant in-article AdSense slot (hidden before approval) */}
            <AdSenseUnit slotKey="articleInContent" hasSubstantialContent={article.content.length > 300} />

            {/* Long-form Original Article Content */}
            <div className="prose prose-invert prose-slate max-w-none prose-headings:font-display prose-headings:text-white prose-a:text-blue-400 prose-table:border-collapse prose-th:border prose-th:border-slate-800 prose-th:bg-[#0D1426] prose-th:px-3 prose-th:py-2 prose-td:border prose-td:border-slate-800 prose-td:px-3 prose-td:py-2">
              <ReactMarkdown>{article.content}</ReactMarkdown>
            </div>

            {/* Clean unboxed tags */}
            {article.tags.length > 0 && (
              <div className="pt-6 border-t border-slate-800 text-xs text-slate-400">
                <span className="text-slate-500 mr-2">Topics:</span>
                {article.tags.join(' · ')}
              </div>
            )}

            <button
              type="button"
              onClick={() => navigate('/news')}
              className="inline-flex items-center gap-2 text-sm font-medium text-blue-400 hover:text-blue-300"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to All Gaming News</span>
            </button>
          </div>

          {/* Desktop Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <AdSenseUnit slotKey="desktopSidebar" hasSubstantialContent={true} />

            <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-5 space-y-4">
              <h2 className="text-base font-display font-bold text-white">Related Guides &amp; News</h2>
              <div className="space-y-4">
                {related.map((item) => (
                  <div key={item.id} className="border-t border-slate-800/80 pt-3 first:border-t-0 first:pt-0">
                    <div className="text-[11px] text-slate-400">
                      {item.category} · {item.readingTimeMinutes} min read
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/news/${item.slug}`)}
                      className="text-left text-sm font-semibold text-white hover:text-blue-300 mt-1 transition-colors"
                    >
                      {item.title}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </article>
    );
  }

  // Portal Listing View: /news
  const filtered = published.filter((article) => {
    const matchesCat = selectedCategory === 'All' || article.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      article.title.toLowerCase().includes(q) ||
      article.excerpt.toLowerCase().includes(q) ||
      article.tags.some((t) => t.toLowerCase().includes(q));
    return matchesCat && matchesQuery;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="text-xs text-slate-400">
            Home <span aria-hidden="true">/</span> Gaming News &amp; Guides
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-white">
            Gaming News &amp; Original Guides
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            Original mobile gaming guides, patch breakdowns, hardware tests, and esports coverage written for Nur PlayZ.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <label htmlFor="news-search" className="sr-only">
            Search articles
          </label>
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="news-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search guides, sensitivity, esports..."
            className="w-full bg-[#0B1020] border border-slate-800 focus:border-blue-500 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
              selectedCategory === cat
                ? 'bg-blue-600 text-white'
                : 'bg-[#0D1426] border border-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-10 text-center space-y-2">
          <p className="text-base font-medium text-white">No articles match your filter.</p>
          <p className="text-xs text-slate-400">
            Try switching categories or clearing your search query.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((article) => (
            <article
              key={article.id}
              className="rounded-2xl overflow-hidden bg-[#0B1020] border border-slate-800 flex flex-col justify-between group"
            >
              <div className="h-48 overflow-hidden">
                <MediaImage
                  src={article.featuredImage}
                  alt={article.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="text-xs text-slate-400">
                    <span className="text-blue-300">{article.category}</span>
                    <span className="mx-1.5">·</span>
                    <span>{article.publishedAt}</span>
                    <span className="mx-1.5">·</span>
                    <span>{article.readingTimeMinutes} min</span>
                  </div>
                  <h2 className="text-lg font-display font-bold text-white leading-snug">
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
                  </h2>
                  <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                    {article.excerpt}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/news/${article.slug}`)}
                  className="text-xs font-semibold text-blue-400 hover:text-blue-300 self-start"
                >
                  Read Article →
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
