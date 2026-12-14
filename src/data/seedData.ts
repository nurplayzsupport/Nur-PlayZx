import type {
  AdSenseConfig,
  Article,
  CommunityPost,
  GameHub,
  LegalPageContent,
  LiveStreamItem,
  PremiumPlan,
  SocialLinksConfig,
  StoreProduct,
  Tournament,
} from '../types/nurplayz';

export const BRAND_LOGO_URL = '/assets/aistudio/step_1_media_4_d7593104.png';
export const HERO_ARENA_URL = '/src/assets/images/hero_nur_playz_arena_1797255881191.jpg';
export const FF_INDIA_ART_URL = '/src/assets/images/game_free_fire_india_1797255884361.jpg';
export const FF_MAX_ART_URL = '/src/assets/images/game_free_fire_max_1797255882493.jpg';
export const GANGSTAR_ART_URL = '/src/assets/images/game_gangstar_mirage_1797255885916.jpg';
export const STORE_HEADSET_URL = '/src/assets/images/store_pro_headset_1797255884637.jpg';
export const STORE_PERIPHERALS_URL = '/src/assets/images/store_pro_peripherals_1797255886638.jpg';

export const DEFAULT_SOCIAL_LINKS: SocialLinksConfig = {
  youtube: 'https://www.youtube.com/@NurPlayZx',
  facebook: 'https://www.facebook.com/NurPlayZx',
  instagram: 'https://www.instagram.com/nurplayzx',
  kick: 'https://kick.com/nurplayzx',
  discord: 'https://discord.gg/Cf5PeKTvSW',
  contactEmail: 'nurplayz.support@gmail.com',
  locationLabel: 'India · Independent Gaming Community',
};

export const INITIAL_LIVE_STREAMS: LiveStreamItem[] = [
  {
    id: 'stream-yt-weekend-scrims',
    platform: 'youtube',
    title: 'Free Fire India Weekend Squad Scrims & Custom Rooms',
    description:
      'Live tactical commentary, squad drop analysis, and community custom rooms hosted on the official Nur PlayZ YouTube channel. Room IDs are shared with verified Discord members.',
    streamUrl: 'https://www.youtube.com/@NurPlayZx/live',
    embedUrl: '',
    thumbnailUrl: FF_INDIA_ART_URL,
    status: 'upcoming',
    scheduledAt: 'Saturday · 19:30 IST',
    announcement:
      'Custom room lobby codes will drop in the Nur PlayZ Discord 15 minutes before broadcast start. Subscribe on YouTube and turn on notifications.',
    featured: true,
    gameLabel: 'Free Fire India',
  },
  {
    id: 'stream-kick-ffmax-ranked',
    platform: 'kick',
    title: 'Free Fire MAX Late-Night Ranked Push & 90Hz HUD Showcase',
    description:
      'Unfiltered gameplay sessions, sensitivity testing, and live viewer squad queue on Kick. Watch via the official Kick player or join chat directly on Kick.',
    streamUrl: 'https://kick.com/nurplayzx',
    embedUrl: 'https://player.kick.com/nurplayzx?autoplay=false&muted=true',
    thumbnailUrl: FF_MAX_ART_URL,
    status: 'upcoming',
    scheduledAt: 'Sunday · 21:00 IST',
    announcement: 'Follow Nur PlayZ on Kick to get instant live alerts when ranked queues open.',
    featured: false,
    gameLabel: 'Free Fire MAX',
  },
  {
    id: 'stream-fb-gangstar-city',
    platform: 'facebook',
    title: 'Gangstar Mirage City District Heists & Viewer Challenges',
    description:
      'Live open-world showcase exploring Gangstar Mirage City missions, vehicle loadouts, and viewer-voted street challenges on Facebook Live.',
    streamUrl: 'https://www.facebook.com/NurPlayZx',
    embedUrl: '',
    thumbnailUrl: GANGSTAR_ART_URL,
    status: 'upcoming',
    scheduledAt: 'Wednesday · 20:00 IST',
    announcement: 'Drop your challenge ideas on our official Facebook page ahead of the broadcast.',
    featured: false,
    gameLabel: 'Gangstar Mirage City',
  },
  {
    id: 'stream-ig-community-qa',
    platform: 'instagram',
    title: 'Nur PlayZ Setup Tour, Sensitivity Q&A & Behind-the-Scenes',
    description:
      'Interactive mobile livestream on Instagram covering Android gaming setups, tournament announcements, and quick community Q&A. Opens directly in Instagram Live.',
    streamUrl: 'https://www.instagram.com/nurplayzx',
    embedUrl: '',
    thumbnailUrl: HERO_ARENA_URL,
    status: 'upcoming',
    scheduledAt: 'Friday · 18:30 IST',
    announcement: 'Instagram Live streams open directly on our official Instagram profile.',
    featured: false,
    gameLabel: 'Community Special',
  },
  {
    id: 'stream-yt-recent-replay',
    platform: 'youtube',
    title: 'Nur PlayZ Esports Warmup & Squad Strategy Session (Archive)',
    description:
      'Replay archive of our previous tactical scrims and sensitivity workshop. Watch past streams and highlights on the official Nur PlayZ YouTube channel.',
    streamUrl: 'https://www.youtube.com/@NurPlayZx/streams',
    embedUrl: '',
    thumbnailUrl: HERO_ARENA_URL,
    status: 'ended',
    scheduledAt: 'Recent Broadcast · YouTube',
    announcement: '',
    featured: false,
    gameLabel: 'Free Fire India',
  },
];

export const DEFAULT_ADSENSE_CONFIG: AdSenseConfig = {
  publisherId: '',
  approvedAndEnabled: false,
  verificationMetaAdded: false,
  adsTxtConfigured: false,
  slots: {
    homepageBanner: { enabled: false, slotId: '' },
    articleInContent: { enabled: false, slotId: '' },
    guideTop: { enabled: false, slotId: '' },
    desktopSidebar: { enabled: false, slotId: '' },
  },
};

export const INITIAL_GAMES: GameHub[] = [
  {
    id: 'game-free-fire-india',
    slug: 'free-fire-india',
    name: 'Free Fire India',
    tagline: 'Competitive squad rotations, Android sensitivity optimization, and regional custom rooms.',
    genre: 'Battle Royale · Tactical Shooter',
    platform: 'Android & iOS',
    description:
      'Dedicated independent fan hub for Free Fire India players. Find custom HUD blueprints, mid-range Android FPS optimization guides, character synergy breakdowns, and community-run Solo, Duo, and Squad scrims.',
    bannerUrl: FF_INDIA_ART_URL,
    officialDownloadUrl: 'https://play.google.com/store',
    officialDownloadLabel: 'Check Official Google Play Store Listing',
    publisherNote:
      'Nur PlayZ is an independent fan community and is not affiliated with, endorsed by, or officially connected to Garena.',
    featured: true,
    tips: [
      'Lower shadow quality and enable High FPS on 60Hz/90Hz Android devices to keep drag-headshot response consistent during late-zone fights.',
      'Pair an active movement or healing skill with a reliable gloo-wall durability passive for Clash Squad clutch rounds.',
      'Always assign one dedicated IGL (In-Game Leader) for zone rotations before the third circle closes.',
    ],
    reviewScore: 'Editorial Focus · Competitive Mobile BR',
    reviewSummary:
      'Fast 10-minute match pacing, accessible hardware requirements across budget Android phones, and deep squad utility make it a staple of Indian mobile esports.',
    isSample: true,
  },
  {
    id: 'game-free-fire-max',
    slug: 'free-fire-max',
    name: 'Free Fire MAX',
    tagline: 'Enhanced visual effects, Craftland map tactics, and high-refresh-rate control setups.',
    genre: 'Battle Royale · HD Tactical',
    platform: 'Android & iOS',
    description:
      'Your dedicated Free Fire MAX resource hub covering Ultra-HD visual tuning without thermal throttling, Craftland custom map practice codes, weapon recoil comparisons, and weekly community tournaments.',
    bannerUrl: FF_MAX_ART_URL,
    officialDownloadUrl: 'https://play.google.com/store/apps/details?id=com.dts.freefiremax',
    officialDownloadLabel: 'Official Google Play Store',
    publisherNote:
      'Nur PlayZ is an independent fan community and is not affiliated with, endorsed by, or officially connected to Garena.',
    featured: true,
    tips: [
      'Disable unnecessary lobby HD animations if your device warms up past 41°C during extended ranked sessions.',
      'Practice 1v1 gloo-wall crouch placements in Craftland training rooms for 10 minutes before queueing Ranked.',
      'Use separate Red Dot and 2x sensitivity sliders to prevent over-flicking on mid-range AR sprays.',
    ],
    reviewScore: 'Editorial Focus · High-Fidelity Mobile BR',
    reviewSummary:
      'Brings upgraded audio spatialization, sharper textures, and Craftland creativity while preserving competitive cross-play progression.',
    isSample: true,
  },
  {
    id: 'game-gangstar-mirage-city',
    slug: 'gangstar-mirage-city',
    name: 'Gangstar Mirage City',
    tagline: 'Open-world heist strategy, vehicle tuning guides, district maps, and community challenges.',
    genre: 'Open-World Action · Sandbox',
    platform: 'Android & iOS',
    description:
      'Independent community portal dedicated to Gangstar Mirage City. Explore district progression guides, high-speed escape routes, mission walkthroughs, graphics presets for Android devices, and timed community events.',
    bannerUrl: GANGSTAR_ART_URL,
    officialDownloadUrl: 'https://play.google.com/store',
    officialDownloadLabel: 'Check Official Store Availability',
    publisherNote:
      'Nur PlayZ is an independent fan community and is not affiliated with or officially endorsed by the publisher of Gangstar Mirage City.',
    featured: true,
    tips: [
      'Invest early mission rewards into armor upgrades and a nimble getaway vehicle before attempting high-heat district contracts.',
      'Learn alley shortcuts around the coastal highway to break pursuit line-of-sight quickly.',
      'Use custom touch-control transparency in open-world driving mode for clearer corner visibility.',
    ],
    reviewScore: 'Editorial Focus · Open-World Sandbox',
    reviewSummary:
      'Combines dense urban exploration, vertical street chases, and customizable loadouts tailored for mobile action enthusiasts.',
    isSample: true,
  },
];

export const INITIAL_ARTICLES: Article[] = [
  {
    id: 'art-ff-india-sensitivity-guide',
    slug: 'free-fire-india-android-sensitivity-and-hud-blueprint',
    title: 'Free Fire India Complete Android Sensitivity & 3-Finger HUD Blueprint (Sample Guide)',
    excerpt:
      'A structured methodology for calibrating General, Red Dot, and Sniper sensitivity on 60Hz, 90Hz, and 120Hz Android phones without relying on risky third-party apps.',
    content: `## Why Default Sensitivity Holds Back Close-Range Consistency

Every Android screen panel has a different touch sampling rate, DPI density, and display refresh rate. Copying a random streamer's sensitivity numbers rarely works on your exact phone because a 6.7-inch AMOLED 120Hz panel registers thumb travel very differently from a compact 60Hz LCD display.

### Step 1: Establish Your Baseline General Sensitivity
Start in the Training Grounds with **General Sensitivity** set between **85 and 95** for 60Hz phones, or **78 to 88** for 90Hz/120Hz displays. Perform a 180-degree thumb swipe from the center of the right half of your screen to the edge:
- If your camera rotates less than 160 degrees, increase General by 5 points.
- If your camera overshoots past 200 degrees, reduce General by 4 points.

### Step 2: Tune Red Dot for Controlled Vertical Drag
Red Dot sensitivity governs short-to-mid range headshot tracking with SMGs and ARs. Rather than maxing it to 100 immediately, step up in increments of 3 while firing controlled 4-round bursts at stationary and strafing bots.

| Device Refresh Rate | Suggested General | Suggested Red Dot | 2x Scope | Sniper Scope |
| --- | --- | --- | --- | --- |
| 60Hz Budget Android | 90 – 96 | 84 – 90 | 76 – 82 | 50 – 58 |
| 90Hz Mid-Range | 84 – 90 | 80 – 86 | 72 – 78 | 48 – 54 |
| 120Hz Flagship | 78 – 86 | 76 – 84 | 68 – 74 | 45 – 52 |

### Step 3: Clean 3-Finger Claw Ergonomics
Moving your **Jump** or **Quick Weapon Switch** button to the top-left corner frees your right thumb strictly for aiming and gloo-wall deployment. Spend three consecutive days in unranked Clash Squad before bringing a new HUD into competitive tournaments.

> **Editorial Note (Sample Content):** This guide is an original starter sample article included for development. Administrators can edit or replace it anytime from the Admin Dashboard.`,
    category: 'Gaming Guides',
    gameSlug: 'free-fire-india',
    tags: ['Free Fire India', 'Sensitivity', 'HUD Guide', 'Android Optimization'],
    featuredImage: FF_INDIA_ART_URL,
    authorName: 'Nur PlayZ Editorial',
    authorRole: 'Community Guide Desk',
    publishedAt: '2026-12-10',
    readingTimeMinutes: 4,
    published: true,
    isSample: true,
  },
  {
    id: 'art-ff-max-thermal-fps',
    slug: 'free-fire-max-high-fps-without-thermal-throttling',
    title: 'Free Fire MAX Graphics Tuning: Sustaining Stable FPS Without Overheating (Sample Guide)',
    excerpt:
      'How to balance texture clarity, directional footstep audio, and battery thermals during two-hour ranked push sessions and tournament scrims.',
    content: `## Frame Stability Beats Maxed Post-Processing

In competitive Clash Squad and Battle Royale endgames, a locked 60 FPS frame time gives you noticeably smoother gloo-wall placement than an unstable 90 FPS that dips to 38 FPS the moment four squads throw grenades.

### Recommended Competitive Settings
1. **Graphics Preset:** Smooth or Standard for 4GB–6GB RAM devices; Ultra (with Shadows Off) for Snapdragon 7/8 or Dimensity 8000+ chipsets.
2. **High FPS:** Always set to **High** so input polling stays responsive.
3. **FF MAX Exclusive Effects:** Keep Audio spatialization ON for cleaner directional footstep cues, while setting lobby animations to Classic to minimize idle GPU heat.

### Practical Thermal Habits for Indian Summers
- Remove thick silicone phone cases during scrims so heat dissipates evenly through the backplate.
- Avoid charging while playing custom rooms; fast charging generates extra battery heat that triggers early CPU throttling.
- Close background social media video apps before launching the match.

> **Editorial Note (Sample Content):** Original starter guide included for development and customizable in the Admin Dashboard.`,
    category: 'Gaming Technology',
    gameSlug: 'free-fire-max',
    tags: ['Free Fire MAX', 'FPS', 'Android Performance', 'Esports'],
    featuredImage: FF_MAX_ART_URL,
    authorName: 'Nur PlayZ Editorial',
    authorRole: 'Hardware & Performance Desk',
    publishedAt: '2026-12-08',
    readingTimeMinutes: 3,
    published: true,
    isSample: true,
  },
  {
    id: 'art-gangstar-mirage-beginner-economy',
    slug: 'gangstar-mirage-city-early-progression-and-escape-routes',
    title: 'Gangstar Mirage City Progression Guide: Smart Upgrades & High-Heat Escape Routes (Sample Guide)',
    excerpt:
      'Build a reliable starter garage, prioritize mission gear that saves time, and master downtown alley shortcuts in Gangstar Mirage City.',
    content: `## Smart Early-Game Resource Allocation

Open-world action sandboxes reward players who invest in mobility and survivability before chasing cosmetic upgrades. In Gangstar Mirage City, your first few hours go much smoother when you focus on three pillars:

### 1. Prioritize Handling Over Raw Top Speed
A hypercar with high straight-line velocity loses time if you spin out on wet coastal intersections. Upgrade **braking, tires, and suspension** first so tight alley turns remain predictable under pursuit pressure.

### 2. Map Three Reliable Cooldown Zones
Every district features multi-level parking structures, waterfront docks, and elevated highway exits. Memorize at least three vertical cover spots where aerial patrols lose visual lock quickly.

### 3. Balanced Mission Loadout
- **Primary:** Compact rifle with quick reload speed for mid-range street cover.
- **Secondary:** High-mobility SMG usable during rapid repositioning.
- **Utility:** Armor plates and smoke/distraction gear before starting high-tier district contracts.

> **Editorial Note (Sample Content):** Original starter article included for development. Replace or expand with your own original coverage in the Admin Dashboard.`,
    category: 'Gangstar Mirage City News',
    gameSlug: 'gangstar-mirage-city',
    tags: ['Gangstar Mirage City', 'Open World', 'Progression', 'Walkthrough'],
    featuredImage: GANGSTAR_ART_URL,
    authorName: 'Nur PlayZ Editorial',
    authorRole: 'Open-World Desk',
    publishedAt: '2026-12-05',
    readingTimeMinutes: 4,
    published: true,
    isSample: true,
  },
  {
    id: 'art-esports-squad-comms',
    slug: 'building-clean-squad-communications-for-mobile-tournaments',
    title: 'Esports Playbook: Building Calm Squad Communications for Indian Mobile Tournaments (Sample Guide)',
    excerpt:
      'Turn chaotic voice chat into crisp callouts with standardized compass directions, damage calls, and role-specific decision rules.',
    content: `## Why Most Amateur Squads Lose Winnable Endgames

Individual aim wins early skirmishes, but **information discipline** wins tournament lobbies. When four players shout simultaneously in final zones, critical cues—like a flanking sniper or an expiring gloo-wall—get buried.

### The 3-Part Callout Standard
Every combat callout should follow **Location → Count → Condition**:
- *"240 degrees, blue warehouse roof, two players, one cracked."*
- *"Right ridge behind rock, solo flanker, knocked."*

### Clear Role Ownership
- **IGL (In-Game Leader):** Calls zone timing, vehicle rotations, and disengage orders.
- **Primary Fragger:** Takes first contact and immediately reports enemy positions.
- **Support / Utility:** Tracks squad medkits, gloo-walls, and covers revive angles.
- **Sniper / Anchor:** Holds off-angles and calls third-party squads rotating behind you.

> **Editorial Note (Sample Content):** Starter esports guide ready for Admin customization.`,
    category: 'Esports',
    gameSlug: 'free-fire-india',
    tags: ['Esports', 'Squad Strategy', 'Tournaments', 'Communication'],
    featuredImage: HERO_ARENA_URL,
    authorName: 'Nur PlayZ Editorial',
    authorRole: 'Tournament Desk',
    publishedAt: '2026-12-02',
    readingTimeMinutes: 3,
    published: true,
    isSample: true,
  },
];

export const INITIAL_TOURNAMENTS: Tournament[] = [
  {
    id: 'tourn-ff-india-cup',
    gameSlug: 'free-fire-india',
    title: 'Nur PlayZ Free Fire India Weekend Squad Scrims (Sample)',
    description:
      'Free-entry community Squad scrimmage structured for clean competitive practice, transparent point tracking, and fair play.',
    bannerUrl: FF_INDIA_ART_URL,
    format: 'Squad',
    entryFeeInr: 0,
    prizePool: 'Community Trophy & Featured Spotlight',
    maxParticipants: 48,
    registeredCount: 0,
    startDate: '2026-12-20 19:00 IST',
    status: 'upcoming',
    rules: [
      'Mobile devices only — emulators, triggers, scripts, or modified game files result in immediate disqualification.',
      'All four squad members must use their registered In-Game UIDs when joining the custom room.',
      'Room ID and Password are shared with approved captains 15 minutes before match start.',
      'Screenshots of match results must be submitted within 10 minutes of match completion.',
    ],
    schedule: [
      { round: 'Match 1 — Bermuda', time: '19:00 IST', mapOrMode: 'Squad Classic · Full Map' },
      { round: 'Match 2 — Purgatory', time: '19:35 IST', mapOrMode: 'Squad Classic · Full Map' },
      { round: 'Match 3 — Kalahari', time: '20:10 IST', mapOrMode: 'Squad Classic · Finals' },
    ],
    leaderboard: [],
    announcement: 'Sample tournament template — Admin can publish live community rooms and approve registrations from the Admin Dashboard.',
    isSample: true,
  },
  {
    id: 'tourn-ff-max-solo',
    gameSlug: 'free-fire-max',
    title: 'Free Fire MAX Clash Solo Showdown (Sample)',
    description:
      'High-intensity Solo custom lobby testing positioning, utility timing, and endgame composure in Free Fire MAX.',
    bannerUrl: FF_MAX_ART_URL,
    format: 'Solo',
    entryFeeInr: 0,
    prizePool: 'Community Spotlight & Profile Recognition',
    maxParticipants: 48,
    registeredCount: 0,
    startDate: '2026-12-22 20:00 IST',
    status: 'upcoming',
    rules: [
      'Strict anti-teaming policy: solo players collaborating with others will be permanently banned from Nur PlayZ events.',
      'Minimum account level 30 required for fair matchmaking integrity.',
      'No abusive voice or text chat in lobby channels.',
    ],
    schedule: [
      { round: 'Qualifier Lobby A', time: '20:00 IST', mapOrMode: 'Solo Battle Royale' },
      { round: 'Final Lobby', time: '20:45 IST', mapOrMode: 'Top 24 Finals' },
    ],
    leaderboard: [],
    announcement: 'Sample Solo tournament template. Register after signing in to test the registration and admin approval flow.',
    isSample: true,
  },
  {
    id: 'tourn-gangstar-mirage-time-trial',
    gameSlug: 'gangstar-mirage-city',
    title: 'Gangstar Mirage City Street Circuit Challenge (Sample)',
    description:
      'Independent community challenge for Gangstar Mirage City players featuring verified run submissions and district leaderboards.',
    bannerUrl: GANGSTAR_ART_URL,
    format: 'Duo',
    entryFeeInr: 0,
    prizePool: 'Community Leaderboard Feature',
    maxParticipants: 32,
    registeredCount: 0,
    startDate: '2026-12-24 18:30 IST',
    status: 'upcoming',
    rules: [
      'Stock or standard in-game upgraded vehicles only; modded clients are strictly prohibited.',
      'Unedited gameplay clip required for leaderboard verification.',
      'Duo teams compete across two coastal and downtown checkpoints.',
    ],
    schedule: [
      { round: 'Stage 1 — Coastal Sprint', time: '18:30 IST', mapOrMode: 'Time Trial Submission' },
      { round: 'Stage 2 — Downtown Heist Escape', time: '19:30 IST', mapOrMode: 'Verified Run Review' },
    ],
    leaderboard: [],
    announcement: 'Sample Gangstar Mirage City event template manageable independently in the Admin Dashboard.',
    isSample: true,
  },
];

export const INITIAL_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'sample-welcome-post',
    authorId: 'nurplayz-editorial',
    authorName: 'Nur PlayZ Team',
    authorGamerId: 'NurPlayZOfficial',
    authorAvatar: BRAND_LOGO_URL,
    authorPremium: true,
    gameSlug: 'free-fire-india',
    content:
      'Welcome to the Nur PlayZ Community Hub! Sign in with Google to share your clean gameplay highlights, sensitivity tips, squad recruitment posts, and feedback for Free Fire India, Free Fire MAX, and Gangstar Mirage City. (Sample Community Post)',
    likesCount: 0,
    commentsCount: 0,
    status: 'active',
    createdAt: '2026-12-12T10:00:00Z',
    isSample: true,
  },
];

export const INITIAL_STORE_PRODUCTS: StoreProduct[] = [
  {
    id: 'prod-pro-headset',
    name: 'Nur PlayZ Acoustic Pro Wireless Headset (Sample)',
    category: 'Gaming Headphones',
    description:
      'Low-latency 2.4GHz & Bluetooth gaming headset with crisp directional footstep tuning, detachable noise-cancelling mic, and breathable memory-foam earcups.',
    priceInr: 2999,
    compareAtInr: 3999,
    stock: 24,
    imageUrl: STORE_HEADSET_URL,
    sku: 'NPZ-HD-01',
    active: true,
    isSample: true,
  },
  {
    id: 'prod-mechanical-combo',
    name: 'Compact 65% Mechanical Keyboard & Ultralight Mouse Set (Sample)',
    category: 'Gaming Keyboard',
    description:
      'Tactile hot-swappable 65% mechanical gaming keyboard paired with a 58g precision optical gaming mouse built for desk setups and creators.',
    priceInr: 3499,
    compareAtInr: 4499,
    stock: 15,
    imageUrl: STORE_PERIPHERALS_URL,
    sku: 'NPZ-KB-02',
    active: true,
    isSample: true,
  },
  {
    id: 'prod-finger-sleeves',
    name: 'Pro Breathable Carbon-Fiber Mobile Gaming Thumb Sleeves (4-Pack) (Sample)',
    category: 'Gaming Accessories',
    description:
      'Ultra-thin sweat-resistant conductive fiber thumb sleeves engineered for consistent touchscreen drag control during long mobile esports matches.',
    priceInr: 349,
    compareAtInr: 499,
    stock: 80,
    imageUrl: STORE_PERIPHERALS_URL,
    sku: 'NPZ-ACC-03',
    active: true,
    isSample: true,
  },
  {
    id: 'prod-esports-jersey',
    name: 'Nur PlayZ Official Community Esports Jersey — Obsidian Edition (Sample)',
    category: 'Gaming Clothing',
    description:
      'Lightweight moisture-wicking athletic jersey designed in Nur PlayZ obsidian navy with crisp electric blue piping. Custom gamertag print option.',
    priceInr: 999,
    compareAtInr: 1299,
    stock: 40,
    imageUrl: HERO_ARENA_URL,
    sku: 'NPZ-CLO-04',
    active: true,
    isSample: true,
  },
];

export const INITIAL_PREMIUM_PLANS: PremiumPlan[] = [
  {
    id: 'plan-free',
    name: 'Community Free',
    priceInr: 0,
    interval: 'Free',
    badgeLabel: 'Member',
    benefits: [
      'Full access to all public gaming news, guides, and game hubs',
      'Participate in community posts, comments, and likes',
      'Register for free-entry community tournaments',
      'Access to browser warmup mini-games and YouTube gaming highlights',
    ],
  },
  {
    id: 'plan-pro-monthly',
    name: 'Nur PlayZ Pro Pass',
    priceInr: 99,
    interval: 'Monthly',
    badgeLabel: 'Pro Supporter',
    highlighted: true,
    benefits: [
      'Verified Premium Profile Badge across Community & Leaderboards',
      'Exclusive Obsidian, Electric, Violet, and Emerald profile themes',
      'Listing in the Nur PlayZ Premium Supporter Directory',
      'Priority tournament slot announcements & supporter-only scrims',
      'Direct support for independent Indian gaming journalism & servers',
    ],
  },
  {
    id: 'plan-pro-yearly',
    name: 'Nur PlayZ Annual Legend',
    priceInr: 899,
    interval: 'Yearly',
    badgeLabel: 'Annual Legend',
    benefits: [
      'All Pro Pass benefits for 12 months (save over 24%)',
      'Annual Legend recognition in the Premium Member Directory',
      'Early access to official Nur PlayZ merchandise drops',
      'Priority community moderation support & feedback channel',
    ],
  },
];

export const INITIAL_LEGAL_PAGES: LegalPageContent[] = [
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    lastUpdated: '2026-12-14',
    summary: 'Explains what personal data Nur PlayZ collects, how we use it, cookie choices, Google AdSense advertising disclosures, and your account deletion rights.',
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'When you browse public articles, guides, or game hubs on Nur PlayZ, you do not need to create an account. If you choose to sign in using Google Authentication, we receive your basic account identifier, display name, profile photo, and email address. Private contact information (such as your email or optional shipping details for store orders) is stored strictly in an isolated private record accessible only to you and authorized site administrators.',
      },
      {
        heading: '2. Why We Collect Information',
        body: 'We use account information strictly to authenticate your community posts, comments, tournament registrations, store demo/live orders, and support requests, as well as to prevent spam and enforce Community Guidelines.',
      },
      {
        heading: '3. Google AdSense, Analytics & Third-Party Cookies',
        body: 'Once Nur PlayZ is approved for Google AdSense and advertising is enabled by the site administrator, third-party vendors including Google may use cookies to serve ads based on a user’s prior visits to this website or other websites. Users may opt out of personalized advertising by visiting Google Ads Settings (https://adssettings.google.com) or AboutAds (https://www.aboutads.info). We do not load advertising scripts before official approval and explicit publisher activation.',
      },
      {
        heading: '4. Data Retention & Account Deletion',
        body: 'We retain your profile and activity data only for as long as your account remains active or as needed to maintain tournament and order records. You may request export or permanent deletion of your account and personal information at any time by contacting the site administrator via our Contact Us page.',
      },
    ],
  },
  {
    slug: 'terms',
    title: 'Terms and Conditions',
    lastUpdated: '2026-12-14',
    summary: 'Rules governing your use of the Nur PlayZ website, tournaments, community discussions, and online store.',
    sections: [
      {
        heading: '1. Independent Community Status',
        body: 'Nur PlayZ is an independent gaming fan community and editorial platform. All game titles, trademarks, logos, and assets mentioned on this website remain the property of their respective publishers. Nur PlayZ is not an official website of Garena or any other game publisher.',
      },
      {
        heading: '2. Acceptable Use & Fair Play',
        body: 'Users must refrain from posting abusive content, cheating/hacking tutorials, unauthorized game currency offers, stolen account listings, or spam. Violation of fair-play rules results in removal from tournaments and account suspension.',
      },
      {
        heading: '3. Content Ownership',
        body: 'Original guides, news articles, and branding published by Nur PlayZ may not be scraped or republished without written permission. Users retain ownership of original community posts they create while granting Nur PlayZ a license to display them on the platform.',
      },
    ],
  },
  {
    slug: 'disclaimer',
    title: 'Disclaimer',
    lastUpdated: '2026-12-14',
    summary: 'Editorial independence, non-affiliation statement, and informational accuracy notice.',
    sections: [
      {
        heading: 'No Official Publisher Affiliation',
        body: 'Nur PlayZ is an independent fan-operated gaming community. References to Free Fire India, Free Fire MAX, Gangstar Mirage City, or any other game are strictly for editorial news, educational guides, reviews, and community discussion.',
      },
      {
        heading: 'External Links & Official Downloads',
        body: 'Download links displayed in our game hubs direct exclusively to official app stores or publisher portals. Nur PlayZ never hosts unauthorized APK files, game mods, or third-party injectors.',
      },
    ],
  },
  {
    slug: 'cookie-policy',
    title: 'Cookie Policy',
    lastUpdated: '2026-12-14',
    summary: 'Details on essential session cookies, local preferences, and advertising cookie consent controls.',
    sections: [
      {
        heading: 'Essential Cookies & Local Storage',
        body: 'We use essential browser storage to maintain your Firebase sign-in session, shopping cart items, and cookie consent choice.',
      },
      {
        heading: 'Advertising & Analytics Cookies',
        body: 'Advertising cookies (such as Google AdSense) are inactive until approved and enabled by the publisher. You can update your cookie preferences or clear cookies through your browser settings at any time.',
      },
    ],
  },
  {
    slug: 'data-protection',
    title: 'Data Protection and User Rights',
    lastUpdated: '2026-12-14',
    summary: 'How we protect your personal information and honor access, correction, and erasure requests.',
    sections: [
      {
        heading: 'Security Safeguards',
        body: 'Nur PlayZ uses Firebase Authentication, strict Firestore security rules with PII collection isolation, HTTPS transport encryption, and server-side API secret management so private credentials are never exposed in client code.',
      },
      {
        heading: 'Your Rights',
        body: 'You have the right to access your stored profile data, correct inaccurate details directly from your profile page, withdraw consent for optional cookies, and request complete account deletion by contacting the administrator.',
      },
    ],
  },
  {
    slug: 'community-guidelines',
    title: 'Community Guidelines',
    lastUpdated: '2026-12-14',
    summary: 'Standards for respectful, safe, and welcoming discussions across Indian and international gaming communities.',
    sections: [
      {
        heading: 'Respect Every Player',
        body: 'Harassment, hate speech, personal attacks, doxxing, or sharing private contact information of other players is strictly prohibited.',
      },
      {
        heading: 'Zero Tolerance for Scams & Cheats',
        body: 'Promoting free diamond generators, account trading, password sharing, aimbots, or phishing links will result in immediate moderation action and permanent removal.',
      },
      {
        heading: 'Reporting & Moderation',
        body: 'Every community post includes a Report button. Administrators review submitted reports promptly through the Moderation Queue.',
      },
    ],
  },
  {
    slug: 'dmca',
    title: 'Copyright / DMCA Policy',
    lastUpdated: '2026-12-14',
    summary: 'Procedure for reporting alleged copyright infringement on Nur PlayZ.',
    sections: [
      {
        heading: 'Respecting Intellectual Property',
        body: 'Nur PlayZ publishes original editorial content and legitimate embedded YouTube videos using the official YouTube Data API. If you believe any user-generated post or material infringes your copyright, please contact the site administrator with a description of the copyrighted work, the exact URL on Nur PlayZ, and your contact information for prompt review and removal.',
      },
    ],
  },
  {
    slug: 'advertising-disclosure',
    title: 'Advertising Disclosure',
    lastUpdated: '2026-12-14',
    summary: 'Transparent disclosure regarding Google AdSense placement, editorial integrity, and YouTube embeds.',
    sections: [
      {
        heading: 'How Advertising Supports Nur PlayZ',
        body: 'To keep gaming guides, news, and free-entry community tournaments accessible, Nur PlayZ is designed to support Google AdSense once reviewed and approved by Google. Advertisement slots are strictly separated from buttons, download links, and interactive controls.',
      },
      {
        heading: 'Editorial Independence & YouTube Policy',
        body: 'Advertisers do not influence our game reviews or guides. We never encourage visitors to click advertisements, never place ads over YouTube video players, and never claim that embedded YouTube videos generate website AdSense revenue.',
      },
    ],
  },
  {
    slug: 'donation-policy',
    title: 'Donation Policy',
    lastUpdated: '2026-12-14',
    summary: 'How voluntary community donations work, server-side payment verification, and fund transparency.',
    sections: [
      {
        heading: 'Voluntary Community Support',
        body: 'Donations to Nur PlayZ are voluntary contributions used to support hosting costs, original content creation, tournament administration, and community infrastructure. Donations do not confer ownership, gambling odds, or guaranteed tournament wins.',
      },
      {
        heading: 'Verified Transactions Only',
        body: 'Online donations are processed only when live payment gateway credentials (such as Razorpay/UPI) are configured and cryptographically verified on the server. Donations are non-refundable except in verified cases of duplicate or unauthorized billing.',
      },
    ],
  },
  {
    slug: 'refund-policy',
    title: 'Refund and Cancellation Policy',
    lastUpdated: '2026-12-14',
    summary: 'Cancellation and return guidelines for physical gaming accessories and merchandise ordered from the Nur PlayZ Store.',
    sections: [
      {
        heading: 'Demo Mode vs Live Orders',
        body: 'When the Gaming Store operates in Safe Demo Mode (before live Razorpay payment credentials are configured), no real money is charged and demo orders are strictly for workflow preview.',
      },
      {
        heading: 'Live Physical Goods Returns',
        body: 'Once live store checkout is enabled, orders for physical gaming accessories or clothing may be cancelled prior to shipment, and damaged or defective items may be reported within 7 days of delivery via Contact Us for replacement or refund review.',
      },
    ],
  },
  {
    slug: 'premium-terms',
    title: 'Premium Membership Terms',
    lastUpdated: '2026-12-14',
    summary: 'Terms governing optional Nur PlayZ Premium memberships, verification, and expiration.',
    sections: [
      {
        heading: 'Verified Activation Only',
        body: 'Paid Premium memberships are never activated without verified server-side payment confirmation or explicit administrator grant. Benefits include profile badges, custom profile themes, and supporter directory listing.',
      },
      {
        heading: 'No Pay-to-Win',
        body: 'Premium membership never grants competitive advantages, extra points, or guaranteed placements in Nur PlayZ tournaments.',
      },
    ],
  },
];
