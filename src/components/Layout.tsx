import React, { useState } from 'react';
import {
  Crown,
  Gamepad2,
  Heart,
  Home,
  Menu,
  Newspaper,
  PlaySquare,
  Shield,
  ShoppingBag,
  Trophy,
  User as UserIcon,
  Users,
  X,
  Film,
  Joystick,
  Info,
  Mail,
  Trash2,
  Plus,
  Minus,
  Radio,
  Share2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BRAND_LOGO_URL } from '../data/seedData';
import { calculateCartSummary, formatInr, isSafeHttpUrl } from '../utils/nurPlayzLogic';
import { getSocialPlatformCards, PlatformBrandIcon } from './SocialIcons';

const FULL_NAV_ITEMS = [
  { label: 'Home', path: '/', icon: Home },
  { label: 'Live Hub', path: '/live', icon: Radio },
  { label: 'Games', path: '/games', icon: Gamepad2 },
  { label: 'Gaming News', path: '/news', icon: Newspaper },
  { label: 'Tournaments', path: '/tournaments', icon: Trophy },
  { label: 'Videos', path: '/videos', icon: PlaySquare },
  { label: 'Reels / Shorts', path: '/shorts', icon: Film },
  { label: 'Online Games', path: '/online-games', icon: Joystick },
  { label: 'Community', path: '/community', icon: Users },
  { label: 'Social Hub', path: '/social', icon: Share2 },
  { label: 'Gaming Store', path: '/store', icon: ShoppingBag },
  { label: 'Premium', path: '/premium', icon: Crown },
  { label: 'Donation / Support', path: '/donate', icon: Heart },
  { label: 'About Us', path: '/about', icon: Info },
  { label: 'Contact Us', path: '/contact', icon: Mail },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    route,
    navigate,
    user,
    profile,
    isAdmin,
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    clearCart,
    placeDemoOrder,
    socialLinks,
    legalPages,
    toast,
    showToast,
  } = useApp();

  const [menuOpen, setMenuOpen] = useState(false);
  const [cookieChoice, setCookieChoice] = useState<string | null>(() => {
    try {
      return localStorage.getItem('nurplayz_cookie_consent');
    } catch {
      return null;
    }
  });
  const [checkoutName, setCheckoutName] = useState('');
  const [checkoutSubmitting, setCheckoutSubmitting] = useState(false);

  const cartSummary = calculateCartSummary(cart);

  const handleSaveCookie = (choice: 'essential' | 'all') => {
    setCookieChoice(choice);
    try {
      localStorage.setItem('nurplayz_cookie_consent', choice);
    } catch {
      // Ignore
    }
  };

  const handleDemoCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setCartOpen(false);
      navigate('/login');
      showToast('Please sign in before placing a demo store order.', 'info');
      return;
    }
    const name = (checkoutName || profile?.username || '').trim();
    if (name.length < 2) {
      showToast('Enter a recipient name (at least 2 characters).', 'error');
      return;
    }
    setCheckoutSubmitting(true);
    try {
      await placeDemoOrder(name);
      setCheckoutName('');
      setCartOpen(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Checkout failed.', 'error');
    } finally {
      setCheckoutSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#060811] text-slate-100 pb-16 md:pb-0">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-[#060811]/92 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto h-full px-4 md:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark + Official Nur PlayZ Logo */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="flex items-center gap-2.5 text-lg font-display font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            <img
              src={BRAND_LOGO_URL}
              alt="Nur PlayZ logo"
              className="w-8 h-8 rounded-full object-cover border border-red-500/75"
            />
            <span>Nur PlayZ</span>
          </a>

          {/* Zone 2: 5 concise single-line text links (desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-300"
          >
            {[
              { label: 'Games', path: '/games' },
              { label: 'Live', path: '/live' },
              { label: 'News', path: '/news' },
              { label: 'Tournaments', path: '/tournaments' },
              { label: 'Social', path: '/social' },
            ].map((item) => {
              const active = route === item.path || (item.path !== '/' && route.startsWith(item.path));
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(item.path);
                  }}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-white border-blue-500'
                      : 'border-transparent hover:text-white hover:border-slate-700'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open full navigation menu"
              className="py-1 text-slate-400 hover:text-white transition-colors whitespace-nowrap shrink-0 flex items-center gap-1"
            >
              <span>Explore</span>
              <Menu className="w-4 h-4" />
            </button>
          </nav>

          {/* Zone 3: Single Primary Action (Sign In / Profile) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate(user ? '/profile' : '/login')}
              className="px-4 py-2 text-xs md:text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {user ? profile?.username || 'Profile' : 'Sign In'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full">{children}</main>

      {/* Comprehensive Footer */}
      <footer className="mt-16 border-t border-slate-800/80 bg-[#080C18]">
        {!cookieChoice && (
          <div
            role="region"
            aria-label="Cookie preferences"
            className="border-b border-slate-800/80 bg-[#0B1122]"
          >
            <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-slate-300 leading-relaxed">
                Nur PlayZ uses essential cookies for sign-in and preferences. Advertising cookies remain
                inactive until approved.{' '}
                <button
                  type="button"
                  onClick={() => navigate('/legal/cookie-policy')}
                  className="text-blue-400 underline underline-offset-2"
                >
                  Cookie Policy
                </button>
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleSaveCookie('essential')}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-medium whitespace-nowrap"
                >
                  Essential Only
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveCookie('all')}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs text-white font-medium whitespace-nowrap"
                >
                  Accept
                </button>
              </div>
            </div>
          </div>
        )}
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={BRAND_LOGO_URL}
                alt="Nur PlayZ"
                className="w-10 h-10 rounded-full object-cover border border-red-500/75"
              />
              <div>
                <div className="text-base font-display font-bold text-white">Nur PlayZ</div>
                <div className="text-xs text-slate-400">Your Gaming Universe. Your Community.</div>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Independent Indian and international gaming community publishing original guides,
              fair-play community tournaments, videos, and curated gaming gear. Not affiliated with
              Garena or any game publisher.
            </p>
            <div className="text-xs text-slate-500">{socialLinks.locationLabel}</div>
          </div>

          {/* Platform Navigation */}
          <div>
            <h3 className="text-sm font-display font-semibold text-white mb-3">Platform</h3>
            <ul className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs text-slate-400">
              {FULL_NAV_ITEMS.map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(item.path);
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="/admin"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/admin');
                  }}
                  className="hover:text-white transition-colors text-blue-400"
                >
                  Admin Dashboard
                </a>
              </li>
            </ul>
          </div>

          {/* Legal & Privacy */}
          <div>
            <h3 className="text-sm font-display font-semibold text-white mb-3">Legal &amp; Policies</h3>
            <ul className="space-y-1.5 text-xs text-slate-400">
              {legalPages.slice(0, 7).map((page) => (
                <li key={page.slug}>
                  <a
                    href={`/legal/${page.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/legal/${page.slug}`);
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {page.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* More Policies + Social Links */}
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-display font-semibold text-white mb-3">
                Monetization &amp; Rights
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-400">
                {legalPages.slice(7).map((page) => (
                  <li key={page.slug}>
                    <a
                      href={`/legal/${page.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/legal/${page.slug}`);
                      }}
                      className="hover:text-white transition-colors"
                    >
                      {page.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2 border-t border-slate-800/80 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-300">Official Social Channels</span>
                <a
                  href="/social"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/social');
                  }}
                  className="text-[11px] text-blue-400 hover:text-blue-300"
                >
                  Social Hub →
                </a>
              </div>
              <div className="flex flex-wrap gap-2">
                {getSocialPlatformCards(socialLinks).map((item) =>
                  isSafeHttpUrl(item.url) ? (
                    <a
                      key={item.key}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#10182E] hover:bg-[#182444] border border-slate-800 text-xs text-slate-200 hover:text-white transition-colors"
                    >
                      <PlatformBrandIcon platform={item.key} className={`w-3.5 h-3.5 ${item.iconTextClass}`} />
                      <span>{item.name}</span>
                    </a>
                  ) : (
                    <span key={item.key} className="text-xs text-slate-600">
                      {item.name}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800/70 py-4 px-4 md:px-6 text-xs text-slate-500">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>© {new Date().getFullYear()} Nur PlayZ. Independent Gaming Community.</span>
            <div className="flex items-center gap-4">
              <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="hover:text-slate-300">
                Sitemap
              </a>
              <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="hover:text-slate-300">
                robots.txt
              </a>
              <a href="/ads.txt" target="_blank" rel="noopener noreferrer" className="hover:text-slate-300">
                ads.txt
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar (56px height; combined with 56px top bar = 112px <= 13.3% of 844px mobile viewport!) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-14 bg-[#080C18]/95 backdrop-blur-md border-t border-slate-800 grid grid-cols-5 items-center"
      >
        {[
          { label: 'Home', path: '/', icon: Home },
          { label: 'Live', path: '/live', icon: Radio },
          { label: 'Games', path: '/games', icon: Gamepad2 },
          { label: 'Events', path: '/tournaments', icon: Trophy },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = route === tab.path || (tab.path !== '/' && route.startsWith(tab.path));
          return (
            <button
              key={tab.path}
              type="button"
              onClick={() => navigate(tab.path)}
              className={`flex flex-col items-center justify-center h-full transition-colors ${
                active ? 'text-blue-400' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium mt-0.5">{tab.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open all pages menu"
          className="flex flex-col items-center justify-center h-full text-slate-400 hover:text-white"
        >
          <Menu className="w-5 h-5" />
          <span className="text-[10px] font-medium mt-0.5">Menu</span>
        </button>
      </nav>

      {/* Full Navigation Slide-Over Drawer (All 14 Nav Links + Cart + Admin) */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
          <div
            role="dialog"
            aria-label="Nur PlayZ full navigation menu"
            className="w-full max-w-sm bg-[#0B1020] border-l border-slate-800 h-full flex flex-col"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <img
                  src={BRAND_LOGO_URL}
                  alt="Nur PlayZ"
                  className="w-8 h-8 rounded-full object-cover border border-red-500/75"
                />
                <span className="font-display font-bold text-white">Nur PlayZ Menu</span>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-1">
              {FULL_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = route === item.path;
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => {
                      navigate(item.path);
                      setMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors min-h-[44px] ${
                      active
                        ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <div className="pt-3 mt-3 border-t border-slate-800 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setCartOpen(true);
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-800/60 min-h-[44px]"
                >
                  <span className="flex items-center gap-3">
                    <ShoppingBag className="w-4 h-4 text-emerald-400" />
                    Shopping Cart
                  </span>
                  <span className="font-mono text-xs tabular-nums text-slate-400">
                    {cartSummary.totalItems} items
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    navigate('/admin');
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-violet-300 hover:bg-violet-500/15 min-h-[44px]"
                >
                  <Shield className="w-4 h-4" />
                  <span>{isAdmin ? 'Admin Dashboard (Active)' : 'Admin Dashboard'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    navigate(user ? '/profile' : '/login');
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-blue-300 hover:bg-blue-500/15 min-h-[44px]"
                >
                  <UserIcon className="w-4 h-4" />
                  <span>{user ? 'My Gamer Profile' : 'Login / Sign Up'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Shopping Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
          <div
            role="dialog"
            aria-label="Shopping Cart"
            className="w-full max-w-md bg-[#0B1020] border-l border-slate-800 h-full flex flex-col"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
              <h2 className="font-display font-bold text-white text-base">
                Gaming Store Cart ({cartSummary.totalItems})
              </h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close shopping cart"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <ShoppingBag className="w-10 h-10 text-slate-600 mx-auto" />
                  <p className="text-sm text-slate-400">Your cart is empty.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      navigate('/store');
                    }}
                    className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-medium hover:bg-blue-500"
                  >
                    Browse Gaming Gear
                  </button>
                </div>
              ) : (
                cart.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="flex gap-3 pb-4 border-b border-slate-800/80 items-center"
                  >
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-16 h-16 rounded-xl object-cover bg-slate-900 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-white truncate">{product.name}</div>
                      <div className="text-xs text-slate-400 tabular-nums mt-0.5">
                        {formatInr(product.priceInr)} each
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, -1)}
                          aria-label={`Decrease quantity for ${product.name}`}
                          className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-white"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-mono tabular-nums w-6 text-center">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, 1)}
                          aria-label={`Increase quantity for ${product.name}`}
                          className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-white"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="text-sm font-semibold text-white tabular-nums">
                      {formatInr(product.priceInr * quantity)}
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <form onSubmit={handleDemoCheckout} className="p-5 border-t border-slate-800 space-y-3 bg-[#080C18]">
                <div className="space-y-1 text-xs text-slate-400">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="tabular-nums text-slate-200">{formatInr(cartSummary.subtotalInr)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping (Free over ₹1,499)</span>
                    <span className="tabular-nums text-slate-200">
                      {cartSummary.shippingInr === 0 ? 'Free' : formatInr(cartSummary.shippingInr)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-semibold text-white pt-1 border-t border-slate-800">
                    <span>Total (INR)</span>
                    <span className="tabular-nums">{formatInr(cartSummary.grandTotalInr)}</span>
                  </div>
                </div>

                <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-3 py-2 text-[11px] text-amber-200">
                  Safe Demo Mode: Live Razorpay billing is not active yet. Submitting saves a demo order record without charging any payment method.
                </div>

                <div>
                  <label htmlFor="cart-customer-name" className="block text-xs text-slate-400 mb-1">
                    Recipient Name
                  </label>
                  <input
                    id="cart-customer-name"
                    type="text"
                    value={checkoutName || profile?.username || ''}
                    onChange={(e) => setCheckoutName(e.target.value)}
                    placeholder="Your full name"
                    required
                    className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={clearCart}
                    aria-label="Clear cart"
                    className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    type="submit"
                    disabled={checkoutSubmitting}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium transition-colors"
                  >
                    {checkoutSubmitting ? 'Recording Demo Order...' : 'Place Safe Demo Order'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed top-16 md:top-20 right-4 z-50 max-w-sm rounded-xl px-4 py-3 text-xs font-medium shadow-lg border ${
            toast.type === 'success'
              ? 'bg-emerald-950/95 border-emerald-500/40 text-emerald-100'
              : toast.type === 'error'
              ? 'bg-rose-950/95 border-rose-500/40 text-rose-100'
              : 'bg-[#10182E]/95 border-blue-500/40 text-blue-100'
          }`}
        >
          {toast.text}
        </div>
      )}

    </div>
  );
}
