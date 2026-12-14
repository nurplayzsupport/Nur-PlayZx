import React, { useState } from 'react';
import {
  CheckCircle2,
  Crown,
  Heart,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MediaImage } from '../components/MediaImage';
import {
  calculateCartSummary,
  formatInr,
  validateDonationAmount,
} from '../utils/nurPlayzLogic';

const STORE_CATEGORIES = [
  'All',
  'Gaming Accessories',
  'Gaming Headphones',
  'Gaming Mouse',
  'Gaming Keyboard',
  'Merchandise',
  'Gaming Clothing',
] as const;

export function StorePage() {
  const { products, orders, cart, addToCart, setCartOpen, user } = useApp();
  const [category, setCategory] = useState<(typeof STORE_CATEGORIES)[number]>('All');
  const [search, setSearch] = useState('');

  const cartSummary = calculateCartSummary(cart);
  const filtered = products.filter((p) => {
    if (!p.active) return false;
    const matchCat = category === 'All' || p.category === category;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="text-xs text-slate-400">
            Home <span aria-hidden="true">/</span> Gaming Store
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-white">
            Nur PlayZ Gaming Store
          </h1>
          <p className="text-sm text-slate-400 max-w-2xl">
            Curated gaming hardware, mobile accessories, and community clothing in INR. We never
            sell stolen accounts, unauthorized game currency, or prohibited digital items.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold whitespace-nowrap self-start md:self-auto"
        >
          <ShoppingCart className="w-4 h-4" />
          <span className="tabular-nums">
            Cart ({cartSummary.totalItems}) · {formatInr(cartSummary.subtotalInr)}
          </span>
        </button>
      </div>

      {/* Safe Demo Mode Disclosure */}
      <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-4 py-3 text-xs text-amber-200 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <span>
          <strong>Safe Demo Mode Active:</strong> Live payment credentials are not enabled yet. You
          can test cart, checkout validation, and order history without any real charge.
        </span>
      </div>

      {/* Search & Category Tabs */}
      <div className="space-y-4">
        <div className="relative w-full max-w-md">
          <label htmlFor="store-search" className="sr-only">
            Search store products
          </label>
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="store-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search headsets, keyboards, jerseys..."
            className="w-full bg-[#0B1020] border border-slate-800 focus:border-blue-500 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {STORE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap ${
                category === cat
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#0D1426] border border-slate-800 text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((product) => (
          <article
            key={product.id}
            className="rounded-2xl overflow-hidden bg-[#0B1020] border border-slate-800 flex flex-col justify-between"
          >
            <div className="h-52 overflow-hidden">
              <MediaImage src={product.imageUrl} alt={product.name} />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-1.5">
                <div className="text-xs text-slate-400">
                  {product.category} <span aria-hidden="true">·</span> Stock:{' '}
                  <span className="tabular-nums">{product.stock}</span>
                </div>
                <h2 className="text-lg font-display font-bold text-white leading-snug">
                  {product.name}
                </h2>
                <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                  {product.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-800/80">
                <div>
                  <div className="text-xl font-display font-bold text-emerald-400 tabular-nums">
                    {formatInr(product.priceInr)}
                  </div>
                  {product.compareAtInr && (
                    <div className="text-xs text-slate-500 line-through tabular-nums">
                      {formatInr(product.compareAtInr)}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => addToCart(product)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-semibold min-h-[40px]"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>{product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Signed-in Order History */}
      {user && orders.length > 0 && (
        <section className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 space-y-4">
          <h2 className="text-lg font-display font-bold text-white">Your Order History</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2 pr-4">Order ID</th>
                  <th className="py-2 pr-4">Recipient</th>
                  <th className="py-2 pr-4">Items</th>
                  <th className="py-2 pr-4">Total</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 text-slate-200">
                {orders.map((ord) => (
                  <tr key={ord.id}>
                    <td className="py-3 pr-4 font-mono">{ord.id}</td>
                    <td className="py-3 pr-4">{ord.customerName}</td>
                    <td className="py-3 pr-4 tabular-nums">{ord.itemsCount}</td>
                    <td className="py-3 pr-4 tabular-nums">{formatInr(ord.totalInr)}</td>
                    <td className="py-3 capitalize text-blue-300">{ord.status.replace('_', ' ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

export function PremiumPage() {
  const { premiumPlans, integrations, profile, user, navigate, showToast } = useApp();

  const handlePlanSelect = (planName: string, priceInr: number) => {
    if (priceInr === 0) {
      navigate(user ? '/profile' : '/login');
      return;
    }
    if (!integrations.razorpayConfigured) {
      showToast(
        `${planName} requires verified Razorpay payment configuration. Paid memberships are never activated without server-verified payment.`,
        'info'
      );
      return;
    }
    showToast(`Initiating verified checkout for ${planName}...`, 'info');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 space-y-10">
      <div className="space-y-2 max-w-2xl">
        <div className="text-xs text-slate-400">
          Home <span aria-hidden="true">/</span> Premium Membership
        </div>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-white flex items-center gap-3">
          <Crown className="w-8 h-8 text-violet-400" />
          <span>Nur PlayZ Premium Membership</span>
        </h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          Support independent Indian gaming guides and fair-play tournaments. All public articles
          and core community features stay free—Premium adds supporter badges, custom profile
          themes, and directory recognition without pay-to-win advantages.
        </p>
      </div>

      {profile?.isPremium && (
        <div className="rounded-2xl bg-violet-600/15 border border-violet-500/40 p-5 text-sm text-violet-100">
          Your account currently holds verified <strong>Nur PlayZ Premium</strong> status.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {premiumPlans.map((plan) => (
          <div
            key={plan.id}
            className={`rounded-2xl p-6 flex flex-col justify-between space-y-6 border ${
              plan.highlighted
                ? 'bg-[#101730] border-violet-500/60'
                : 'bg-[#0B1020] border-slate-800'
            }`}
          >
            <div className="space-y-4">
              <div className="text-xs text-violet-300 font-medium">{plan.badgeLabel}</div>
              <div>
                <h2 className="text-2xl font-display font-bold text-white">{plan.name}</h2>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="text-3xl font-display font-bold text-white tabular-nums">
                    {plan.priceInr === 0 ? 'Free' : formatInr(plan.priceInr)}
                  </span>
                  {plan.priceInr > 0 && (
                    <span className="text-xs text-slate-400">/ {plan.interval}</span>
                  )}
                </div>
              </div>

              <ul className="space-y-2.5 text-xs text-slate-300 pt-2 border-t border-slate-800/80">
                {plan.benefits.map((benefit, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handlePlanSelect(plan.name, plan.priceInr)}
              className={`w-full py-3 rounded-xl text-sm font-semibold transition-colors ${
                plan.highlighted
                  ? 'bg-violet-600 hover:bg-violet-500 text-white'
                  : 'bg-[#151F3A] hover:bg-blue-600 text-white'
              }`}
            >
              {plan.priceInr === 0
                ? user
                  ? 'Active Free Tier'
                  : 'Create Free Account'
                : integrations.razorpayConfigured
                ? `Upgrade · ${formatInr(plan.priceInr)}`
                : 'Requires Live Payment Setup'}
            </button>
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 text-xs text-slate-400 space-y-2">
        <div className="font-semibold text-white">Verified Activation Policy</div>
        <p className="leading-relaxed">
          Nur PlayZ strictly verifies every paid membership transaction via server-side cryptographic
          payment signatures (<code className="text-slate-300">/api/payments/verify</code>) or
          signed webhooks before activating paid tiers. Read our{' '}
          <button
            type="button"
            onClick={() => navigate('/legal/premium-terms')}
            className="text-blue-400 underline"
          >
            Premium Membership Terms
          </button>
          .
        </p>
      </div>
    </div>
  );
}

const PRESET_AMOUNTS = [20, 50, 100, 200, 500];

export function DonationPage() {
  const { donations, integrations, navigate, showToast } = useApp();
  const [selectedAmount, setSelectedAmount] = useState<number>(100);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [supporterName, setSupporterName] = useState('');
  const [publicMessage, setPublicMessage] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [paymentStatusMsg, setPaymentStatusMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const effectiveAmount = customAmount.trim() ? Number(customAmount) : selectedAmount;
  const totalVerifiedInr = donations
    .filter((d) => d.verified)
    .reduce((sum, d) => sum + d.amountInr, 0);

  const handleDonateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentStatusMsg(null);
    const check = validateDonationAmount(effectiveAmount);
    if (!check.valid) {
      setPaymentStatusMsg(check.error || 'Enter a valid amount.');
      return;
    }

    setSubmitting(true);
    try {
      const resp = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountInr: effectiveAmount,
          purpose: 'community_donation',
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.configured) {
        setPaymentStatusMsg(
          data.error ||
            'Live Razorpay/UPI gateway credentials are not configured yet. Nur PlayZ never displays a fake payment confirmation without a verified transaction.'
        );
        return;
      }
      showToast(`Verified order ${data.order.id} created via Razorpay.`, 'success');
      setPaymentStatusMsg(
        `Order ${data.order.id} prepared. Complete payment in Razorpay checkout to verify your supporter badge.`
      );
    } catch {
      setPaymentStatusMsg('Unable to reach payment verification server right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-10 space-y-10">
      <div className="space-y-2 max-w-2xl">
        <div className="text-xs text-slate-400">
          Home <span aria-hidden="true">/</span> Donation &amp; Support
        </div>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-white flex items-center gap-3">
          <Heart className="w-8 h-8 text-rose-400" />
          <span>Support the Nur PlayZ Community</span>
        </h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          Voluntary contributions fund server hosting, original Indian gaming journalism, free-entry
          community custom rooms, and tournament moderation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Donation Form */}
        <form
          onSubmit={handleDonateSubmit}
          className="lg:col-span-7 rounded-2xl bg-[#0B1020] border border-slate-800 p-6 space-y-6"
        >
          <div>
            <div className="text-sm font-display font-bold text-white mb-3">
              Select Donation Amount (INR)
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
              {PRESET_AMOUNTS.map((amt) => {
                const active = !customAmount.trim() && selectedAmount === amt;
                return (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      setSelectedAmount(amt);
                      setCustomAmount('');
                    }}
                    className={`py-3 rounded-xl font-mono text-sm font-semibold tabular-nums transition-colors ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'bg-[#11182C] border border-slate-800 text-slate-200 hover:border-blue-500/50'
                    }`}
                  >
                    ₹{amt}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="custom-donation-inr" className="block text-xs text-slate-400 mb-1.5">
              Or Enter Custom Amount (₹20 – ₹1,00,000)
            </label>
            <input
              id="custom-donation-inr"
              type="number"
              min={20}
              max={100000}
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              placeholder="Enter custom ₹ amount"
              className="w-full bg-[#11182C] border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm text-white font-mono tabular-nums"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="supporter-name" className="block text-xs text-slate-400 mb-1.5">
                Supporter Name (Optional)
              </label>
              <input
                id="supporter-name"
                type="text"
                maxLength={80}
                disabled={isAnonymous}
                value={isAnonymous ? '' : supporterName}
                onChange={(e) => setSupporterName(e.target.value)}
                placeholder="Your name or Gamertag"
                className="w-full bg-[#11182C] border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white disabled:opacity-50"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="rounded border-slate-700 bg-[#11182C]"
                />
                <span>Donate anonymously</span>
              </label>
            </div>
          </div>

          <div>
            <label htmlFor="supporter-message" className="block text-xs text-slate-400 mb-1.5">
              Public Supporter Wall Message (Optional)
            </label>
            <textarea
              id="supporter-message"
              rows={2}
              maxLength={300}
              value={publicMessage}
              onChange={(e) => setPublicMessage(e.target.value)}
              placeholder="Leave a message for the Nur PlayZ community..."
              className="w-full bg-[#11182C] border border-slate-800 rounded-xl p-3 text-sm text-white resize-none"
            />
          </div>

          <div className="rounded-xl bg-[#0F172D] border border-slate-800 p-4 text-xs text-slate-300 space-y-1">
            <div className="font-semibold text-white">
              Payment Gateway Status:{' '}
              <span className={integrations.razorpayConfigured ? 'text-emerald-400' : 'text-amber-300'}>
                {integrations.razorpayConfigured
                  ? 'Razorpay & UPI Live (Server-Verified)'
                  : 'Awaiting Razorpay / UPI Credentials'}
              </span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              Every UPI and Razorpay transaction requires cryptographic server verification via
              HMAC-SHA256 before appearing on the Supporter Wall.
            </p>
          </div>

          {paymentStatusMsg && (
            <div
              role="alert"
              className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-4 py-3 text-xs text-amber-200"
            >
              {paymentStatusMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold tabular-nums"
          >
            {submitting
              ? 'Checking Verification Gateway...'
              : `Continue to Verified Support (${formatInr(effectiveAmount || 0)})`}
          </button>

          <p className="text-[11px] text-slate-500">
            Voluntary donations are governed by our{' '}
            <button
              type="button"
              onClick={() => navigate('/legal/donation-policy')}
              className="text-blue-400 underline"
            >
              Donation Policy
            </button>
            .
          </p>
        </form>

        {/* Supporter Wall & Transparency */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 space-y-4">
            <h2 className="text-lg font-display font-bold text-white">Verified Supporter Wall</h2>
            <div className="text-xs text-slate-400 tabular-nums">
              Total Verified Community Support:{' '}
              <strong className="text-emerald-400">{formatInr(totalVerifiedInr)}</strong>
            </div>

            {donations.length === 0 ? (
              <div className="rounded-xl bg-[#0F1629] border border-slate-800 p-4 text-xs text-slate-400 leading-relaxed">
                No verified donations recorded yet. Nur PlayZ displays only real, server-verified
                supporter transactions—never fabricated donor lists.
              </div>
            ) : (
              <div className="space-y-3">
                {donations.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-xl bg-[#0F1629] border border-slate-800 p-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">{d.supporterName}</span>
                      <span className="font-mono text-emerald-400 tabular-nums">
                        {formatInr(d.amountInr)}
                      </span>
                    </div>
                    {d.message && <p className="text-xs text-slate-400">{d.message}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-[#0B1020] border border-slate-800 p-6 space-y-3 text-xs text-slate-400">
            <h3 className="text-sm font-display font-bold text-white">How Your Support Helps</h3>
            <ul className="space-y-2">
              <li>• Keeps all game guides, patch analyses, and tutorials free for every player.</li>
              <li>• Covers Firebase hosting, cloud bandwidth, and YouTube sync automation.</li>
              <li>• Supports clean, moderated free-entry community scrims and tournaments.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
