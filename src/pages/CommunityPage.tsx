import React, { useState } from 'react';
import { Flag, Heart, Image as ImageIcon, MessageSquare, Send, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MediaImage } from '../components/MediaImage';
import { isSafeHttpUrl } from '../utils/nurPlayzLogic';

export function CommunityPage() {
  const {
    user,
    games,
    posts,
    navigate,
    createCommunityPost,
    toggleLikePost,
    reportContent,
    showToast,
  } = useApp();

  const [gameFilter, setGameFilter] = useState('all');
  const [postGameSlug, setPostGameSlug] = useState(games[0]?.slug || 'free-fire-india');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [reportTargetId, setReportTargetId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('Spam or scam promotion');
  const [reportDetails, setReportDetails] = useState('');

  const filteredPosts = posts.filter(
    (p) => p.status === 'active' && (gameFilter === 'all' || p.gameSlug === gameFilter)
  );

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      showToast('Sign in with Google to publish in the Community Hub.', 'info');
      return;
    }
    if (content.trim().length < 2) {
      showToast('Write at least 2 characters before posting.', 'error');
      return;
    }
    if (imageUrl.trim() && !isSafeHttpUrl(imageUrl.trim())) {
      showToast('Image URL must be a valid https:// or http:// link.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await createCommunityPost({
        gameSlug: postGameSlug,
        content,
        imageUrl: imageUrl.trim() || undefined,
      });
      setContent('');
      setImageUrl('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTargetId) return;
    await reportContent({
      targetType: 'post',
      targetId: reportTargetId,
      reason: reportReason,
      details: reportDetails,
    });
    setReportTargetId(null);
    setReportDetails('');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <div className="text-xs text-slate-400">
          Home <span aria-hidden="true">/</span> Community
        </div>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-white">
          Nur PlayZ Community Hub
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl">
          Share HUD setups, squad recruitment notes, and clean gameplay discussions across Free Fire
          India, Free Fire MAX, and Gangstar Mirage City.
        </p>
      </div>

      {/* Post Composer (Gated cleanly on sign-in) */}
      <section className="rounded-2xl bg-[#0B1020] border border-slate-800 p-5">
        {!user ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-display font-bold text-white">
                Join the Conversation
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Public posts are open for reading. Sign in with Google to publish posts, like, or
                report inappropriate content.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Sign In to Post
            </button>
          </div>
        ) : (
          <form onSubmit={handleCreatePost} className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <label htmlFor="community-post-game" className="text-xs font-semibold text-slate-300">
                Create a Community Post
              </label>
              <select
                id="community-post-game"
                value={postGameSlug}
                onChange={(e) => setPostGameSlug(e.target.value)}
                className="bg-[#11182C] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                {games.map((g) => (
                  <option key={g.slug} value={g.slug}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>

            <textarea
              aria-label="Community post content"
              rows={3}
              maxLength={1500}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share your sensitivity tip, tournament squad request, or game discussion..."
              className="w-full bg-[#11182C] border border-slate-800 focus:border-blue-500 rounded-xl p-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none resize-none"
            />

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1">
                <ImageIcon className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="url"
                  aria-label="Optional image URL"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Optional screenshot image URL (https://...)"
                  className="w-full bg-[#11182C] border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>
              <button
                type="submit"
                disabled={submitting || !content.trim()}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-semibold whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{submitting ? 'Publishing...' : 'Publish Post'}</span>
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Filter by Game */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setGameFilter('all')}
          className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap ${
            gameFilter === 'all'
              ? 'bg-blue-600 text-white'
              : 'bg-[#0D1426] border border-slate-800 text-slate-300'
          }`}
        >
          All Communities
        </button>
        {games.map((g) => (
          <button
            key={g.slug}
            type="button"
            onClick={() => setGameFilter(g.slug)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap ${
              gameFilter === g.slug
                ? 'bg-blue-600 text-white'
                : 'bg-[#0D1426] border border-slate-800 text-slate-300'
            }`}
          >
            {g.name}
          </button>
        ))}
      </div>

      {/* Feed */}
      <div className="space-y-4">
        {filteredPosts.length === 0 ? (
          <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-8 text-center text-sm text-slate-400">
            No community posts in this game channel yet.
          </div>
        ) : (
          filteredPosts.map((post) => {
            const gameName = games.find((g) => g.slug === post.gameSlug)?.name || post.gameSlug;
            return (
              <article
                key={post.id}
                className="rounded-2xl bg-[#0B1020] border border-slate-800 p-5 space-y-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {post.authorAvatar ? (
                      <img
                        src={post.authorAvatar}
                        alt={post.authorName}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover border border-slate-700 shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-sm font-bold text-blue-300 shrink-0">
                        {post.authorName.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-sm font-semibold text-white">
                        <span className="truncate">{post.authorName}</span>
                        {post.authorPremium && (
                          <span className="text-[11px] font-medium text-violet-300">· Pro</span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400">
                        {gameName} <span aria-hidden="true">·</span> {post.createdAt.slice(0, 10)}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (!user) {
                        showToast('Sign in to report posts for moderation.', 'info');
                        return;
                      }
                      setReportTargetId(post.id);
                    }}
                    aria-label={`Report post by ${post.authorName}`}
                    className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800/60 transition-colors"
                  >
                    <Flag className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                  {post.content}
                </p>

                {post.imageUrl && isSafeHttpUrl(post.imageUrl) && (
                  <div className="rounded-xl overflow-hidden border border-slate-800 max-h-96">
                    <MediaImage src={post.imageUrl} alt="Community screenshot" />
                  </div>
                )}

                <div className="flex items-center gap-5 pt-2 border-t border-slate-800/80 text-xs text-slate-400">
                  <button
                    type="button"
                    onClick={() => toggleLikePost(post.id)}
                    className="inline-flex items-center gap-1.5 hover:text-rose-400 transition-colors min-h-[36px]"
                  >
                    <Heart className="w-4 h-4" />
                    <span className="tabular-nums">{post.likesCount} Likes</span>
                  </button>
                  <span className="inline-flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4" />
                    <span className="tabular-nums">{post.commentsCount} Comments</span>
                  </span>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Report Post Modal */}
      {reportTargetId && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleReportSubmit}
            className="w-full max-w-md bg-[#0B1020] border border-slate-800 rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-rose-300 font-display font-bold">
              <ShieldAlert className="w-5 h-5" />
              <span>Report Community Post</span>
            </div>
            <div>
              <label htmlFor="report-reason" className="block text-xs text-slate-400 mb-1">
                Reason
              </label>
              <select
                id="report-reason"
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white"
              >
                <option>Spam or scam promotion</option>
                <option>Harassment or abusive language</option>
                <option>Cheats, hacks, or stolen account listing</option>
                <option>Misleading or off-topic content</option>
              </select>
            </div>
            <div>
              <label htmlFor="report-details" className="block text-xs text-slate-400 mb-1">
                Additional Details (Optional)
              </label>
              <textarea
                id="report-details"
                rows={3}
                maxLength={500}
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                className="w-full bg-[#11182C] border border-slate-800 rounded-xl p-3 text-sm text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportTargetId(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white"
              >
                Submit Report
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
