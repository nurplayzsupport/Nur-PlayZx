import React, { useState } from 'react';
import {
  CheckCircle2,
  LogOut,
  Mail,
  Save,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BRAND_LOGO_URL } from '../data/seedData';
import { getSocialPlatformCards, PlatformBrandIcon } from '../components/SocialIcons';
import { isSafeHttpUrl } from '../utils/nurPlayzLogic';

export function AboutPage() {
  const { navigate, socialLinks } = useApp();

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center gap-5">
        <img
          src={BRAND_LOGO_URL}
          alt="Nur PlayZ official emblem"
          className="w-20 h-20 rounded-full object-cover border-2 border-red-500/80 shrink-0"
        />
        <div>
          <div className="text-xs text-blue-300 font-medium">About Nur PlayZ</div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-white mt-1">
            Your Gaming Universe. Your Community.
          </h1>
        </div>
      </div>

      <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 md:p-8 space-y-6 text-sm text-slate-300 leading-relaxed">
        <p>
          <strong>Nur PlayZ</strong> is an independent gaming community platform built for Indian
          gamers and international mobile esports enthusiasts. Our mission is to publish original,
          genuinely helpful gaming guides, organize fair-play community tournaments, showcase
          authentic YouTube gameplay videos and Shorts, and foster respectful player discussions.
        </p>
        <p>
          Every featured game—including <strong>Free Fire India</strong>,{' '}
          <strong>Free Fire MAX</strong>, and <strong>Gangstar Mirage City</strong>—operates inside
          its own dedicated Game Hub so players find relevant tips, updates, and tournaments without
          clutter.
        </p>

        <div className="rounded-xl bg-[#0F172D] border border-slate-800 p-5 space-y-2">
          <h2 className="text-base font-display font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            Editorial Independence &amp; Transparency
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Nur PlayZ is an independent fan community and is not officially affiliated with,
            sponsored by, or endorsed by Garena or any other game publisher. All articles on this
            platform are written originally, all download links point strictly to official app
            stores, and user privacy is protected under our published policies.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/contact')}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
          >
            Contact Nur PlayZ
          </button>
          <button
            type="button"
            onClick={() => navigate('/legal/privacy-policy')}
            className="px-5 py-2.5 rounded-xl bg-[#111932] hover:bg-[#19254A] border border-slate-700 text-slate-200 text-xs font-semibold"
          >
            Read Privacy Policy
          </button>
        </div>

        <div className="pt-4 border-t border-slate-800 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-display font-bold text-white">
              Official Nur PlayZ Social Channels
            </h2>
            <button
              type="button"
              onClick={() => navigate('/social')}
              className="text-xs font-semibold text-blue-400 hover:text-blue-300"
            >
              Open Social Hub →
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {getSocialPlatformCards(socialLinks).map((item) =>
              isSafeHttpUrl(item.url) ? (
                <a
                  key={item.key}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#10182E] hover:bg-[#182548] border border-slate-800 text-xs font-semibold text-slate-100 transition-colors min-h-[42px]"
                >
                  <PlatformBrandIcon platform={item.key} className={`w-4 h-4 ${item.iconTextClass}`} />
                  <span>{item.name}</span>
                </a>
              ) : null
            )}
          </div>
        </div>

        <div className="text-xs text-slate-500 pt-2 border-t border-slate-800">
          Community Support Contact: <span className="text-slate-300">{socialLinks.contactEmail}</span>
        </div>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { socialLinks, submitContactMessage } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2 || !email.includes('@') || subject.trim().length < 2 || message.trim().length < 5) {
      setError('Please complete all fields with a valid email address.');
      return;
    }
    setSubmitting(true);
    try {
      await submitContactMessage({ name, email, subject, message });
      setSent(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <div className="text-xs text-slate-400">
          Home <span aria-hidden="true">/</span> Contact Us
        </div>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-white">Contact Nur PlayZ</h1>
        <p className="text-sm text-slate-400 max-w-2xl">
          Reach out for community tournament inquiries, content feedback, copyright/DMCA notices,
          privacy/account deletion requests, or store support.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 rounded-2xl bg-[#0B1020] border border-slate-800 p-6 space-y-4"
        >
          {sent && (
            <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/40 p-4 text-xs text-emerald-200 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Your message has been delivered to the Nur PlayZ admin team.</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-name" className="block text-xs text-slate-400 mb-1">
                Your Name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="block text-xs text-slate-400 mb-1">
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-subject" className="block text-xs text-slate-400 mb-1">
              Subject
            </label>
            <input
              id="contact-subject"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Tournament support, Privacy request, Partnership..."
              className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-xs text-slate-400 mb-1">
              Message
            </label>
            <textarea
              id="contact-message"
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full bg-[#11182C] border border-slate-800 rounded-xl p-3.5 text-sm text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          {error && (
            <div role="alert" className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold"
          >
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>

        <aside className="lg:col-span-4 rounded-2xl bg-[#0B1020] border border-slate-800 p-6 space-y-4 h-fit">
          <div className="flex items-center gap-2.5 text-white font-display font-bold">
            <Mail className="w-5 h-5 text-blue-400" />
            <span>Direct Administrator Contact</span>
          </div>
          <div className="text-xs text-slate-300 break-all">
            {socialLinks.contactEmail || 'Configure contact email in Admin Dashboard'}
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            For account data deletion, DMCA takedown requests, or moderation appeals, include your
            Nur PlayZ username or relevant page URL so we can respond promptly.
          </p>
        </aside>
      </div>
    </div>
  );
}

export function LegalPage({ slug }: { slug: string }) {
  const { legalPages, socialLinks, navigate } = useApp();
  const page = legalPages.find((p) => p.slug === slug) || legalPages[0];

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Policy Navigation Rail */}
      <aside className="lg:col-span-3 space-y-2">
        <div className="text-xs font-semibold text-slate-400 mb-3">Legal &amp; Policy Directory</div>
        <nav aria-label="Legal policies" className="space-y-1">
          {legalPages.map((p) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => navigate(`/legal/${p.slug}`)}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors ${
                p.slug === page.slug
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-[#0D1426]'
              }`}
            >
              {p.title}
            </button>
          ))}
        </nav>
      </aside>

      {/* Active Policy Document */}
      <article className="lg:col-span-9 rounded-2xl bg-[#0B1020] border border-slate-800 p-6 md:p-8 space-y-6">
        <header className="space-y-2 pb-5 border-b border-slate-800">
          <div className="text-xs text-slate-400">
            Nur PlayZ Policy <span aria-hidden="true">·</span> Last updated: {page.lastUpdated}
          </div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-white">{page.title}</h1>
          <p className="text-sm text-slate-400 leading-relaxed">{page.summary}</p>
        </header>

        <div className="space-y-6">
          {page.sections.map((sec, idx) => (
            <section key={idx} className="space-y-2">
              <h2 className="text-lg font-display font-bold text-white">{sec.heading}</h2>
              <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">{sec.body}</p>
            </section>
          ))}
        </div>

        <div className="pt-5 border-t border-slate-800 text-xs text-slate-400">
          Questions about this policy? Contact{' '}
          <span className="text-slate-200">{socialLinks.contactEmail}</span> or visit our{' '}
          <button
            type="button"
            onClick={() => navigate('/contact')}
            className="text-blue-400 underline"
          >
            Contact Us
          </button>{' '}
          page.
        </div>
      </article>
    </div>
  );
}

export function LoginProfilePage() {
  const { user, profile, isAdmin, signInWithGoogle, logout, updateProfile, games, navigate } =
    useApp();

  const [username, setUsername] = useState(profile?.username || '');
  const [gamerId, setGamerId] = useState(profile?.gamerId || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [profileTheme, setProfileTheme] = useState<
    'obsidian' | 'electric' | 'violet' | 'emerald'
  >(profile?.profileTheme || 'obsidian');
  const [favoriteGames, setFavoriteGames] = useState<string[]>(
    profile?.favoriteGames || ['free-fire-india']
  );
  const [saving, setSaving] = useState(false);

  React.useEffect(() => {
    if (profile) {
      setUsername(profile.username);
      setGamerId(profile.gamerId);
      setBio(profile.bio);
      setProfileTheme(profile.profileTheme);
      setFavoriteGames(profile.favoriteGames);
    }
  }, [profile]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-7 space-y-6 text-center">
          <img
            src={BRAND_LOGO_URL}
            alt="Nur PlayZ"
            className="w-16 h-16 rounded-full object-cover border-2 border-red-500/80 mx-auto"
          />
          <div className="space-y-1.5">
            <h1 className="text-2xl font-display font-bold text-white">Sign In to Nur PlayZ</h1>
            <p className="text-xs text-slate-400 leading-relaxed">
              Sign in with Google to publish community posts, register for tournaments, save your
              Gamer UID, and track demo or live store orders.
            </p>
          </div>

          <button
            type="button"
            onClick={signInWithGoogle}
            className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors min-h-[44px]"
          >
            Continue with Google
          </button>

          <div className="rounded-xl bg-[#0F172D] border border-slate-800 p-3.5 text-left text-[11px] text-slate-400 space-y-1">
            <div className="font-semibold text-slate-200">About Facebook Login</div>
            <p>
              Google Sign-In is pre-configured and live. To also enable Facebook Login, activate the
              Facebook provider with your Meta App ID &amp; Secret inside Firebase Console →
              Authentication → Sign-in method.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const toggleFavGame = (slug: string) => {
    setFavoriteGames((prev) =>
      prev.includes(slug) ? prev.filter((g) => g !== slug) : [...prev, slug].slice(0, 10)
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        username,
        gamerId,
        bio,
        profileTheme,
        favoriteGames,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-10 space-y-6">
      <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={profile?.username || 'Gamer'}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-full object-cover border border-slate-700"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-blue-600/20 flex items-center justify-center">
              <UserIcon className="w-7 h-7 text-blue-300" />
            </div>
          )}
          <div>
            <h1 className="text-xl font-display font-bold text-white">
              {profile?.username || user.displayName}
            </h1>
            <div className="text-xs text-slate-400 mt-0.5">
              {user.email} · {isAdmin ? 'Verified Admin' : profile?.isPremium ? 'Premium Member' : 'Community Member'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isAdmin && (
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold"
            >
              Admin Dashboard
            </button>
          )}
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 space-y-5"
      >
        <h2 className="text-lg font-display font-bold text-white">Edit Gamer Profile</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-username" className="block text-xs text-slate-400 mb-1">
              Username
            </label>
            <input
              id="prof-username"
              type="text"
              required
              maxLength={40}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="prof-gamer-id" className="block text-xs text-slate-400 mb-1">
              Primary Gamer ID / In-Game UID
            </label>
            <input
              id="prof-gamer-id"
              type="text"
              maxLength={40}
              value={gamerId}
              onChange={(e) => setGamerId(e.target.value)}
              placeholder="e.g. 1984720192"
              className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono"
            />
          </div>
        </div>

        <div>
          <label htmlFor="prof-bio" className="block text-xs text-slate-400 mb-1">
            Bio
          </label>
          <textarea
            id="prof-bio"
            rows={3}
            maxLength={300}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Share your favorite role (IGL, Rusher, Sniper) and device..."
            className="w-full bg-[#11182C] border border-slate-800 rounded-xl p-3 text-sm text-white"
          />
        </div>

        <div>
          <div className="text-xs text-slate-400 mb-2">Favorite Games</div>
          <div className="flex flex-wrap gap-2">
            {games.map((g) => {
              const selected = favoriteGames.includes(g.slug);
              return (
                <button
                  key={g.slug}
                  type="button"
                  onClick={() => toggleFavGame(g.slug)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium ${
                    selected
                      ? 'bg-blue-600 text-white'
                      : 'bg-[#11182C] border border-slate-800 text-slate-300'
                  }`}
                >
                  {g.name}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="prof-theme" className="block text-xs text-slate-400 mb-1">
            Profile Accent Theme
          </label>
          <select
            id="prof-theme"
            value={profileTheme}
            onChange={(e) => setProfileTheme(e.target.value as typeof profileTheme)}
            className="bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white"
          >
            <option value="obsidian">Obsidian Navy</option>
            <option value="electric">Electric Blue</option>
            <option value="violet">Neon Violet</option>
            <option value="emerald">Tactical Emerald</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving Profile...' : 'Save Changes'}</span>
        </button>
      </form>
    </div>
  );
}

export function NotFoundPage() {
  const { navigate } = useApp();
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-5">
      <img
        src={BRAND_LOGO_URL}
        alt="Nur PlayZ"
        className="w-16 h-16 rounded-full object-cover border-2 border-red-500/80 mx-auto"
      />
      <div className="font-mono text-sm text-blue-400">Error 404</div>
      <h1 className="text-3xl font-display font-bold text-white">Zone Not Found</h1>
      <p className="text-sm text-slate-400">
        The page you requested does not exist on Nur PlayZ. Return to the main hub or explore our
        active game portals.
      </p>
      <div className="flex items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold"
        >
          Back to Home
        </button>
        <button
          type="button"
          onClick={() => navigate('/games')}
          className="px-5 py-2.5 rounded-xl bg-[#111932] border border-slate-800 text-slate-200 text-sm font-medium"
        >
          Browse Games
        </button>
      </div>
    </div>
  );
}
