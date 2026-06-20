# UCA Universal App — Complete Implementation Roadmap

> **Project**: United Club Association (UCA) — Cross-Platform Social Media + Dashboard App  
> **Platforms**: Android, iOS (Capacitor) + Linux, Windows (Tauri) — macOS excluded (no Mac available)  
> **Budget**: $0 — 100% free infrastructure  
> **Target**: 1000+ users with variable traffic  

---

## 📦 Technology Stack

| Layer | Technology | Purpose | Free Tier |
|-------|-----------|---------|-----------|
| **Mobile Framework** | Ionic React + Capacitor | Android & iOS from one codebase | Unlimited |
| **Desktop Framework** | Tauri (Rust + Webview) | Linux & Windows native apps | Unlimited |
| **Shared UI** | React 18 + TypeScript | Common components across platforms | Unlimited |
| **Backend** | Node.js + Express + Socket.io | API server + real-time WebSocket | Unlimited |
| **Database** | Neon (serverless PostgreSQL) | All relational data | 500MB, 100hrs/month |
| **Media CDN** | Cloudinary | Image/video uploads & optimization | 25GB storage, 25GB bandwidth |
| **Hosting** | Koyeb | Always-on backend hosting (no sleep) | 1GB RAM, 100GB bandwidth |
| **Auth** | Custom JWT + bcrypt | Email OTP verification | Unlimited |
| **Real-time** | Socket.io | Chat, live notifications, typing | Included in backend |
| **Telemetry** | Custom analytics → Neon DB | In-house analytics dashboard | Unlimited |
| **AI** | TensorFlow Lite (on-device) | Smart feed, content moderation | Unlimited |

---

## 🧱 Project Structure (to be created)

```
uca-app/
├── src/                           # Shared React codebase
│   ├── App.tsx                    # Root with platform detection
│   ├── main.tsx                   # Entry point
│   ├── vite.config.ts             # Vite bundler config
│   ├── platforms/
│   │   ├── mobile.ts              # Capacitor-specific APIs
│   │   ├── desktop.ts             # Tauri-specific APIs
│   │   └── web.ts                 # Web fallback
│   ├── theme/
│   │   ├── ThemeContext.tsx        # Dynamic theme provider
│   │   ├── colors.ts             # 28 color presets
│   │   └── fonts.ts              # Custom font definitions
│   ├── store/                     # Zustand state management
│   │   ├── settingsStore.ts      # 20 customization settings
│   │   ├── authStore.ts          # JWT auth state
│   │   ├── feedStore.ts          # Social feed state
│   │   └── rankStore.ts          # 20-rank progression system
│   ├── navigation/
│   │   ├── RootNavigator.tsx      # Tab + stack navigation
│   │   └── types.ts
│   ├── screens/                   # All app screens
│   │   ├── Auth/                  # Login, Register, OTP, Forgot Password
│   │   ├── Feed/                  # Social feed, stories, live
│   │   ├── Explore/               # Discover clubs, members, marketplace
│   │   ├── Events/                # Event hub, calendar, detail
│   │   ├── Chat/                  # DMs, group chats
│   │   ├── Groups/                # Communities
│   │   ├── Live/                  # Live streaming
│   │   ├── Marketplace/           # Buy/sell listings
│   │   ├── Dashboard/             # Ranks, tiers, metrics, admin panel
│   │   ├── Profile/               # User profile
│   │   ├── Settings/              # 20 customization categories
│   │   ├── About/                 # UCA legacy, timeline
│   │   ├── Admin/                 # Superadmin + Admin controls
│   │   └── Badges/                # Achievements system
│   ├── components/                # Shared components
│   │   ├── PostCard.tsx
│   │   ├── StoryRing.tsx
│   │   ├── LivePlayer.tsx
│   │   ├── RankBadge.tsx          # Shows current rank (1-20)
│   │   ├── TierBadge.tsx          # Shows membership tier (T1-T5)
│   │   ├── Starfield.tsx          # Animated background
│   │   ├── Avatar.tsx
│   │   ├── CustomLikeButton.tsx   # Customizable like button
│   │   └── SettingsPanel/         # Reusable setting controls
│   ├── services/                  # API layer
│   │   ├── api.ts                 # Axios/fetch wrapper
│   │   ├── auth.ts                # Auth endpoints
│   │   ├── posts.ts               # Posts CRUD
│   │   ├── events.ts              # Events CRUD
│   │   ├── socket.ts              # Socket.io client
│   │   └── telemetry.ts           # Custom analytics
│   ├── hooks/                     # Custom React hooks
│   │   ├── useSettings.ts
│   │   └── useRank.ts
│   └── ai/                        # On-device AI (TensorFlow Lite)
│       ├── moderation.ts          # Content moderation
│       └── recommendations.ts     # Feed recommendations
├── server/                        # Express + Socket.io backend
│   ├── index.ts                   # Server entry + WebSocket
│   ├── db.ts                      # Neon PostgreSQL connection
│   ├── middleware/
│   │   ├── auth.ts                # JWT verification
│   │   ├── ranks.ts               # Rank-based permission checks
│   │   └── upload.ts              # Cloudinary upload handler
│   ├── routes/
│   │   ├── auth.ts                # Login, Register, OTP, Multi-account
│   │   ├── posts.ts               # Posts CRUD
│   │   ├── comments.ts            # Comments CRUD
│   │   ├── likes.ts               # Like/unlike (includes custom like button)
│   │   ├── follows.ts             # Follow/unfollow
│   │   ├── events.ts              # Event CRUD + highlighting
│   │   ├── clubs.ts               # Club management
│   │   ├── marketplace.ts         # Marketplace listings
│   │   ├── groups.ts              # Group/community management
│   │   ├── chat.ts                # DMs & conversations
│   │   ├── notifications.ts       # Push notification management
│   │   ├── admin.ts               # Admin/superadmin operations
│   │   ├── analytics.ts           # Telemetry endpoints
│   │   ├── support.ts             # Support tickets
│   │   ├── payments.ts            # One-time purchases & subscriptions
│   │   └── customizations.ts      # Custom & limited edition items
│   ├── models/                    # Database queries
│   ├── analytics/                 # Telemetry logging
│   ├── scheduler.ts               # Cron: highlight algorithm, rank updates
│   └── package.json
├── capacitor/                     # Capacitor mobile config
│   ├── android/
│   ├── ios/
│   └── capacitor.config.ts
├── src-tauri/                     # Tauri desktop app
│   ├── src/
│   │   ├── main.rs                # App entry
│   │   ├── commands.rs            # Desktop-specific Rust commands
│   │   ├── tray.rs                # System tray integration
│   │   └── updater.rs             # Auto-update
│   ├── Cargo.toml
│   ├── tauri.conf.json
│   └── icons/
├── public/                        # Static assets
│   ├── images/                    # UCA logos, favicon
│   ├── fonts/                     # Custom .ttf, .otf, .woff2 files
│   └── cursors/                   # Custom cursor images
├── .github/
│   └── workflows/
│       ├── mobile-build.yml       # CI for Android/iOS
│       └── desktop-build.yml      # CI for Linux/Windows
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

---

## 👑 The Three Systems Explained

UCA has **three separate progression systems** that coexist. They are independent — you can be Rank 20 with Tier 1, or Rank 1 with Tier 5. Each serves a different purpose:

| System | What it measures | How to progress | Cost |
|--------|-----------------|-----------------|------|
| **RANKS** (1-20) | Engagement, retention, activity | Post, comment, like, login streaks, event RSVPs | **Free** (money can boost temporarily) |
| **MEMBERSHIP TIERS** (T1-T5) | Premium status & exclusive features | Achievements + subscription fee | **Paid** (monthly/weekly/yearly) |
| **CUSTOMIZATIONS** (20+ items) | Personalization — buy once, own forever | One-time purchase (or free unlocks via ranks/tiers) | **One-time pay** or **free** |

---

## 🏅 Ranks System (20 Ranks — Engagement Based)

Ranks are the **same structure** for Individuals, Clubs, and Companies — only the names change per category. Ranks are achieved purely through engagement. **No money required to reach Rank 20.**

### Rank Names by Category

| Rank | Individual | Club | Company/Sponsor |
|:----:|------------|------|-----------------|
| 1 | **Newcomer** | **New Chapter** | **New Partner** |
| 2 | **Observer** | **Aspiring** | **Curious** |
| 3 | **Learner** | **Emerging** | **Interested** |
| 4 | **Contributor** | **Growing** | **Supportive** |
| 5 | **Active Member** | **Developing** | **Collaborator** |
| 6 | **Regular** | **Established** | **Contributor** |
| 7 | **Enthusiast** | **Notable** | **Investor** |
| 8 | **Advocate** | **Prominent** | **Benefactor** |
| 9 | **Supporter** | **Respected** | **Patron** |
| 10 | **Loyalist** | **Influential** | **Advocate** |
| 11 | **Community Pillar** | **Major** | **Champion** |
| 12 | **Leader** | **Premier** | **Strategic** |
| 13 | **Mentor** | **Flagship** | **Executive** |
| 14 | **Ambassador** | **Elite** | **Diamond** |
| 15 | **Trailblazer** | **Legendary** | **Platinum** |
| 16 | **Visionary** | **Dominant** | **Titan** |
| 17 | **Icon** | **Unstoppable** | **Royal** |
| 18 | **Legend** | **Immortal** | **Imperial** |
| 19 | **Mythic** | **Transcendent** | **Mythic** |
| 20 | **UCA Eternal** | **UCA Eternal** | **UCA Eternal** |

### Rank Progression (Points System)

```javascript
// Points are earned through engagement — completely free
// Money can boost progress but cannot substitute it

function calculateRankPoints(user) {
  return (
    (postsCreated * 10) +
    (commentsWritten * 3) +
    (likesGiven * 1) +
    (likesReceived * 2) +
    (followersGained * 5) +
    (eventsRSVPed * 8) +
    (eventsHosted * 25) +
    (loginStreakDays * 2) +
    (shares * 4) +
    (savedByOthers * 3)
  );
}

// Points needed per rank (scales up)
const RANK_THRESHOLDS = [
  0,      // Rank 1
  50,     // Rank 2
  150,    // Rank 3
  350,    // Rank 4
  700,    // Rank 5
  1200,   // Rank 6
  2000,   // Rank 7
  3200,   // Rank 8
  5000,   // Rank 9
  7500,   // Rank 10
  11000,  // Rank 11
  16000,  // Rank 12
  22000,  // Rank 13
  30000,  // Rank 14
  40000,  // Rank 15
  55000,  // Rank 16
  75000,  // Rank 17
  100000, // Rank 18
  150000, // Rank 19
  250000, // Rank 20
];
```

### Rank Perks (Perks vary per category — here's the Individual view)

| Rank | Perks Unlocked |
|:----:|----------------|
| 1 | Basic profile, browse feed, 3 free customizations |
| 2 | 5 customizations, create posts |
| 3 | Upload images, 10 customizations |
| 4 | Send DMs, 15 customizations |
| 5 | Create events, all 20 customizations free |
| 6 | Access analytics dashboard, post scheduling |
| 7 | Custom like button (basic), priority support |
| 8 | Custom like button (5 designs), beta access |
| 9 | Verified badge (blue check), early event registration |
| 10 | Highlighted profile in search results |
| 11 | Monthly boost (1 featured post), custom profile URL |
| 12 | Unlimited story length, 5 featured posts/month |
| 13 | Access to create limited edition customizations |
| 14 | Sponsored post discounts (20% off) |
| 15 | Featured in "Explore" section, custom rank badge |
| 16 | AI-powered content suggestions, priority matching |
| 17 | Custom rank name (choose your own title) |
| 18 | 100 featured posts/month, exclusive events access |
| 19 | All premium customizations free, lifetime badge |
| 20 | **UCA Eternal** — Name in Hall of Fame, unique badge, direct line to Superadmin, all features unlocked forever |

**Club Rank Perks** (same 20 ranks, different perks — e.g., at Rank 5: "Post unlimited events", at Rank 10: "Featured in Explore")
**Company Rank Perks** (same 20 ranks — e.g., at Rank 5: "Direct DM to clubs", at Rank 10: "Sponsored posts in feed")

---

## 💎 Membership Tiers (T1-T5 — Premium Subscription)

**Tier 1** — Free for everyone (just register).  
**Tiers 2-5** — Require **achievements + subscription fee** (weekly/monthly/yearly).  
**Tiers are GIVEN** by Superadmin (all 5 tiers) and Admin (T2 & T3 only). Users apply/pay, admins approve.

| Feature | T1 | T2 | T3 | T4 | T5 |
|---------|:--:|:--:|:--:|:--:|:--:|
| **Cost** | Free | $3/mo | $7/mo | $15/mo | $30/mo |
| **Achievement Required** | None | 100 points | 500 points | 2500 points | 10000 points |
| **Given By** | Auto | Admin | Admin | Superadmin | Superadmin |
| **Customizations** | 20 free | 20 free + 5 premium | All 20 free + 10 premium | All free + all premium + **1 custom slot** | All free + all premium + **5 custom slots** |
| **Custom Like Button** | ❌ | Basic (5 styles) | 15 styles | 25 styles | Full custom (upload own) |
| **Limited Edition Items** | ❌ | ❌ | ✅ | ✅ | ✅ |
| **Create Limited Editions** | ❌ | ❌ | ❌ | ✅ | ✅ |
| **User-Created Customizations** | ❌ | ❌ | ❌ | **1 slot** | **5 slots** |
| **Remove Ads** | ❌ | ❌ | ✅ | ✅ | ✅ |
| **Priority Support** | ❌ | ❌ | ❌ | ✅ | ✅ |
| **Verified Badge** | ❌ | ❌ | ❌ | ✅ | ✅ |
| **Sponsor Badge (Gold)** | ❌ | ❌ | ❌ | ❌ | ✅ |
| **Profile Boosting** | ❌ | ❌ | ❌ | 2x/month | Unlimited |
| **Custom Profile URL** | ❌ | ❌ | ❌ | ✅ | ✅ |
| **Beta Features** | ❌ | ❌ | ❌ | ❌ | ✅ |

> **Note**: Tiers are **not** required for any rank achievement. A Rank 20 user can be T1 (free) if they choose. Tiers only gate premium/paid features.

---

## 🎨 Customization System (Full Breakdown)

### Three Types of Customizations

#### 1. 🌟 Free Customizations (20 items — everyone gets these)
| # | Setting | Options |
|---|---------|---------|
| 1 | Avatar Shape | 28 shapes (Circle, Square, Hexagon, Heart, Star, Diamond, Pentagon, Octagon, Drop, Flower, Shield, Badge, Ring, Pill, Teardrop, Infinity, Spiral, Gear, Crest, Emblem, Leaf, Cloud, Moon, Lightning, Cross, Hexagon Offset, Octagram, Decagon) |
| 2 | PFP Frame | 28 frames (None, Thin Gold, Thick Line, Neon Glow, Gradient Ring, Star Border, Hexagon, Diamond, Halo, Crown, Laurel, Shield, Badge, Ribbon, Geometric, Floral, Tech Circuit, Cosmic Ring, Ice Crystal, Fire Ring, Electro, Tribal, Minimal, Royal, Classic, Hologram, Hex Grid, Aurora) |
| 3 | PFP Icon Overlay | 28 filters (None, Vivid, Retro, Noir, Warm, Cool, Vintage, Glitch, Neon, Sketch, Watercolor, Pixel, Hologram, Comic, Pastel, Cyberpunk, Sepia, Duotone, Invert, Blur, Sharpen, Mosaic, Oil Paint, Pencil, Pop Art, Emboss, Charcoal, Thermal) |
| 4 | Profile Background | 28 designs (Default Dark, Nebula, Gradient Wave, Particles, Aurora, City Lights, Forest, Ocean Deep, Sunset, Aurora Borealis, Geometric, Hex Grid, Circuit Board, Paint Splatter, Marble, Wood Grain, Starfield, Galaxy Swirl, Cyber Grid, Retro Wave, Minimal Light, Gradient Mesh, Abstract Fluid, Paper Texture, Crystal, Neon City, Synthwave, Matrix Code) |
| 5 | Profile Visibility | 28 modes (Public, Private, Followers Only, Custom, Friends + Friends, Verified Only, Tier 3+ Only, Tier 5 Only, Club Only, Sponsor Only, Hidden from Search, Limited Profile, Minimal Profile, + 16 more) |
| 6 | Swipe Trail Effect | 28 trails (None, Sparkle, Fire, Water Ripple, Neon Line, Rainbow, Star Dust, Smoke, Ice Shard, Lightning, Ink Splash, Glow Worm, Pixel Trail, Heart Beat, Energy Wave, Bubble Trail, Flame, Shadow, Light Beam, Color Fade, Echo, Phantom, Pulse Ring, Ghost, Aurora, Comet, Firefly, Plasma) |
| 7 | Feed Card Style | 28 styles (Default, Minimal, Glassmorphism, Neon, Retro, Bold, Soft, Compact, Spacious, Rounded, Sharp, Gradient, Shadowed, Bordered, Clean, Rich, Polaroid, Magazine, Card Flip, Timeline, Story Style, Article, Tweet Style, Blog, Dashboard, Bento Grid, Metro, Waterfall) |
| 8 | Tab Bar Theme | 28 themes (Default, Floating Pill, Inset, Neon Glow, Gradient Fill, Minimal Line, Glass, Solid Dark, Light, Color Shift, Animated, Thick Bar, Thin Bar, Rounded, Squared, Shadowed, Retro, Cyber, Soft, Bold, Transparent, Patterned, Metallic, Hologram, Cosmic, Neon Pulse, Aurora Shift, Liquid) |
| 9 | Heading Font | 28 fonts (14 existing custom + 14 system: Inter, Roboto, Poppins, Space Grotesk, etc.) |
| 10 | Body Font | 28 fonts (14 readable custom + 14 system) |
| 11 | Theme Accent Color | 28 colors (Cosmic Purple, Nebula Blue, Aurora Green, Solar Orange, Lunar Red, Stellar Pink, Galaxy Teal, Meteor Gold, Cyan, Lime, Rose, Violet, Indigo, Amber, Emerald, Sky, Fuchsia, Crimson, Ocean, Mint, Peach, Lavender, Coral, Turquoise, Champagne, Magenta, Cobalt, Jade) |
| 12 | Theme Mode | 28 modes (Dark, Light, OLED Black, Auto, Scheduled, Twilight, Warm Dark, Cool Dark, Warm Light, Cool Light, Paper, Sepia Dark, Blue Light, Night Mode, Comfort Dark, High Contrast, Low Contrast, Muted, Vibrant, Matte, Glossy, Soft Dark, Soft Light, Amber Tint, Green Tint, Cinema, Reading, Gaming) |
| 13 | Animation Speed | 21 levels (0ms Instant → 2000ms) |
| 14 | Starfield Effect | 28 combos (21 density + 7 animations: Static, Twinkle, Drift, Swirl, Pulse, Wave, Meteor Shower) |
| 15 | Button Style | 28 styles (Pill, Square, Rounded, Underlined, Gradient, Glow, Neon, Glass, Solid, Outlined, Ghost, Light, Dark, Shadowed, 3D, Icon Only, Text Only, Full Width, Compact, Elevated, Flat, Embossed, Metallic, Soft, Bold, Skeuomorphic, Minimal, Premium) |
| 16 | Notification Sound | 28 sounds (Cosmic Chime, Digital Ping, Soft Bell, Nature Chime, Synth Wave, Piano Note, Marimba, Harp, Chime, Wind, Water Drop, Wood Tap, Glass, Metal, Electronic, Retro, Sci-Fi, Alarm, Gentle, Pop, Click, Ring, Siren, Silent, Pixel, Crystal, Thunder, Whisper) |
| 17 | Reading Mode | 28 themes (Dark, Light, Sepia, OLED Black, Night Blue, Paper White, Warm, Cool, Gray, Slate, Amber, Green Tint, Blue Light Filter, High Contrast, Inverted, Monochrome, Duotone, Minimal, Focus Mode, Night Shift, Comfort, Soft Glow, Matte, Eggshell, Charcoal, Coffee, Ocean Breeze, Sunset) |
| 18 | Post Content Density | 21 levels (Title only → Full content + images + metadata) |
| 19 | Highlight Color | 28 colors (same as Theme Accent) |
| 20 | Page Transition | 28 transitions (Slide, Fade, Flip, Cube, Zoom, Scale, Glide, Curl, Page Curl, Card Flip, Swap, Push, Cover, Reveal, Rotate, Spin, Perspective, Slide Fade, Zoom Fade, Blur, Instant, Morph, Fold, Unfold + 5 more) |

#### 2. 💰 Premium Customizations (One-Time Purchase — Buy Once, Own Forever)
These are purchased individually. **No monthly fee.** You buy it, you own it permanently.

| Item | Price | Unlocked By |
|------|-------|------------|
| Animated PFP (video/GIF) | $2.99 | Anyone |
| Branded PFP Frame (company logos) | $4.99 | T3+ |
| Custom Sound Pack (upload your own) | $1.99 | T2+ |
| Exclusive Gradient Color Pack A | $0.99 | Anyone |
| Exclusive Gradient Color Pack B | $1.99 | T3+ |
| Verified Badge (Blue Check) | $2.99/month | T4+ |
| Sponsor Badge (Gold Check) | $4.99/month | T5 only |
| Motion Profile (animated background) | $3.99 | Anyone |
| Custom App Icon Theme | $1.99 | Anyone |
| Exclusive Font Pack | $2.99 | T2+ |
| Custom Like Button Style Pack | $1.99 - $4.99 | T2+ (see below) |
| Custom Rank Badge Design | $2.99 | R15+ |
| Profile Music (plays on visit) | $1.99 | T3+ |
| Custom Emoji Pack | $0.99 | Anyone |
| Story Highlights Icon Set | $1.49 | Anyone |

#### 3. 🏪 Limited Edition Customizations (Time-Limited — Free or Premium)

| Type | Cost | Purpose | Duration | Who Can Create |
|------|------|---------|----------|---------------|
| **Event Highlight Frame** | Free | PFP frame for a specific event | 7-30 days | Superadmin/Admin |
| **Club Anniversary Badge** | Free | Special badge for club milestones | 14 days | Superadmin |
| **Sponsor Collab Frame** | Free for users | Branded frame (sponsor pays) | 30 days | Sponsor (T3+) |
| **Seasonal Theme Pack** | $0.99 | Holiday/special occasion pack | Permanent purchase | Superadmin |
| **Tournament Winner Frame** | Free (earned) | For competition winners | 90 days | Superadmin |
| **Festival Limited Frame** | Free | Cultural/religious festivals | 7 days | Superadmin |
| **Company Launch Frame** | Free | New company on UCA | 14 days | Sponsor (T2+) |
| **UCA Anniversary Pack** | Free | UCA birthday celebration | 14 days | Superadmin |

### Custom Like Button System

| Tier | Max Customization | Styles Available | Upload Own? |
|:----:|:-----------------:|:----------------:|:-----------:|
| T1 | Default only | 1 (default heart) | ❌ |
| T2 | 5 preset styles | Star, Fire, Thumbs Up, Clap, Rocket | ❌ |
| T3 | 15 preset styles | + Heartbeat, Crown, Diamond, Sparkle, Ghost, Laser, Pixel, Rainbow, Neon, Glitch | ❌ |
| T4 | 25 preset styles | + 10 exclusive styles | ❌ (but can pick from all) |
| T5 | Full custom | All 25 + **upload your own image/animation** | ✅ (upload any PNG/GIF) |

**Pricing**: Each like button style pack is a **one-time purchase** ($1.99 for T2 pack, $2.99 for T3 pack, etc.)

### User-Created Customizations (T4 & T5 Only)

| Tier | Slots | What They Can Create | Approval Needed? |
|:----:|:-----:|---------------------|:----------------:|
| T4 | **1 slot** | Custom PFP frame, profile background, or like button | ✅ Admin must approve |
| T5 | **5 slots** | Any customization type (frame, background, font, button, sound, animation) | ✅ Admin must approve |

- Created customizations are **visible on their profile only** (unless they choose to submit for limited edition).
- If approved as limited edition, the creator gets **royalty-free credits** (e.g., 1 month free T5).

---

## 👥 User Roles & Hierarchy (UCA Employees Only)

### Superadmin (1-3 people — Owners/Founders)
Full root access to EVERYTHING. No restrictions. Can give ALL 5 tiers.

### Admin (5-10 people — UCA Staff)
Can give **T2 and T3** only. Moderate content, manage users, manage clubs, handle reports, view limited analytics.
**Cannot**: give T4/T5, view private messages, access raw DB, impersonate users, modify algorithm, manage other admins, access revenue data.

### Moderator (Optional junior staff)
Review reported content, issue temporary mutes.
**Cannot**: ban, delete accounts, access analytics, give any tiers.

---

## 👤 User Types (Non-Admin)

| Type | Description | Progression |
|------|------------|-------------|
| **Member** | Regular user | Rank 1-20 (engagement), Tier 1-5 (subscription), Customizations (one-time buy) |
| **Club Account** | Official club profile | Club Rank 1-20, Club Tier 1-5, Club-specific customizations |
| **Sponsor/Company** | Business account | Company Rank 1-20, Sponsor Tier 1-5, Sponsor customizations + branded content |

---

## 📊 Database Schema (Updated for Ranks + Tiers + Customizations)

### Core Tables

```sql
-- =============================================================
-- USERS & AUTH
-- =============================================================

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  username TEXT UNIQUE NOT NULL,
  bio TEXT DEFAULT '',
  avatar_url TEXT DEFAULT '',
  account_type TEXT DEFAULT 'member', -- 'member' | 'club' | 'sponsor'
  admin_role TEXT DEFAULT 'none', -- 'none' | 'moderator' | 'admin' | 'superadmin'
  
  -- RANK system (engagement-based, 1-20)
  rank_id INTEGER DEFAULT 1 REFERENCES rank_definitions(id),
  rank_points BIGINT DEFAULT 0,
  
  -- TIER system (premium membership, T1-T5)
  membership_tier_id INTEGER DEFAULT 1 REFERENCES membership_tiers(id),
  tier_expires_at TIMESTAMPTZ, -- null for T1 (free forever)
  tier_given_by UUID REFERENCES users(id), -- admin/superadmin who approved
  
  -- Moderation
  is_banned BOOLEAN DEFAULT false,
  is_muted BOOLEAN DEFAULT false,
  is_suspended BOOLEAN DEFAULT false,
  is_verified BOOLEAN DEFAULT false,
  two_factor_enabled BOOLEAN DEFAULT false,
  activity_visibility TEXT DEFAULT 'everyone',
  last_active TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  permanently_deleted BOOLEAN DEFAULT false
);

-- =============================================================
-- RANKS (20 ranks per category)
-- =============================================================

CREATE TABLE rank_definitions (
  id SERIAL PRIMARY KEY, -- 1-20
  category TEXT NOT NULL CHECK (category IN ('individual', 'club', 'company')),
  rank_number INTEGER NOT NULL CHECK (rank_number BETWEEN 1 AND 20),
  name TEXT NOT NULL,
  min_points BIGINT NOT NULL,
  UNIQUE (category, rank_number)
);

CREATE TABLE rank_perks (
  id SERIAL PRIMARY KEY,
  rank_id INTEGER REFERENCES rank_definitions(id),
  perk_key TEXT NOT NULL, -- 'custom_slots', 'like_button_styles', etc.
  perk_value TEXT NOT NULL,
  UNIQUE (rank_id, perk_key)
);

-- =============================================================
-- MEMBERSHIP TIERS (T1-T5, premium subscription)
-- =============================================================

CREATE TABLE membership_tiers (
  id SERIAL PRIMARY KEY, -- 1-5
  name TEXT NOT NULL, -- 'Free', 'Bronze', 'Silver', 'Gold', 'Platinum'
  price_monthly DECIMAL(10,2) NOT NULL,
  price_weekly DECIMAL(10,2),
  price_yearly DECIMAL(10,2),
  min_achievement_points INTEGER DEFAULT 0,
  given_by TEXT NOT NULL, -- 'auto' | 'admin' | 'superadmin'
  UNIQUE (id)
);

CREATE TABLE tier_permissions (
  id SERIAL PRIMARY KEY,
  tier_id INTEGER REFERENCES membership_tiers(id),
  permission_key TEXT NOT NULL,
  permission_value TEXT NOT NULL,
  UNIQUE (tier_id, permission_key)
);

-- =============================================================
-- CUSTOMIZATIONS
-- =============================================================

-- Owned customizations (one-time purchase or free unlock)
CREATE TABLE owned_customizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL, -- 'pfp_frame', 'like_button', 'font_pack', etc.
  item_id TEXT NOT NULL,
  purchase_type TEXT NOT NULL, -- 'free_unlock' | 'one_time_purchase' | 'tier_unlock' | 'rank_unlock'
  price_paid DECIMAL(10,2) DEFAULT 0,
  purchased_at TIMESTAMPTZ DEFAULT NOW(),
  is_active BOOLEAN DEFAULT true,
  UNIQUE (user_id, item_type, item_id)
);

-- Limited edition customizations
CREATE TABLE limited_edition_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_type TEXT NOT NULL,
  item_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  is_free BOOLEAN DEFAULT true,
  price DECIMAL(10,2) DEFAULT 0,
  starts_at TIMESTAMPTZ NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_by UUID REFERENCES users(id),
  is_active BOOLEAN DEFAULT true
);

-- Custom like button styles
CREATE TABLE custom_like_buttons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  style_identifier TEXT NOT NULL, -- 'default_heart' | 'star' | 'fire' | etc.
  is_uploaded BOOLEAN DEFAULT false,
  upload_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User-created customizations (T4 and T5 only)
CREATE TABLE user_created_customizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID REFERENCES users(id) ON DELETE CASCADE,
  customization_type TEXT NOT NULL, -- 'pfp_frame' | 'profile_bg' | 'like_button' | etc.
  name TEXT NOT NULL,
  image_url TEXT NOT NULL,
  is_approved BOOLEAN DEFAULT false,
  approved_by UUID REFERENCES users(id),
  is_public BOOLEAN DEFAULT false, -- if they want to submit as limited edition
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================
-- SUBSCRIPTIONS & PAYMENTS
-- =============================================================

CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  tier_id INTEGER REFERENCES membership_tiers(id),
  billing_cycle TEXT NOT NULL, -- 'weekly' | 'monthly' | 'yearly'
  amount DECIMAL(10,2) NOT NULL,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  is_active BOOLEAN DEFAULT true,
  auto_renew BOOLEAN DEFAULT true
);

CREATE TABLE one_time_purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL, -- 'customization' | 'boost' | 'limited_edition'
  item_id TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  purchased_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE boost_purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  boost_type TEXT NOT NULL, -- 'profile_boost' | 'post_boost' | 'rank_boost'
  days INTEGER NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  starts_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  is_active BOOLEAN DEFAULT true
);

-- ... rest of tables same as before (posts, comments, likes, follows,
-- events, messages, notifications, analytics, etc.)
```

---

## 💳 Monetization Model Summary

| What | Pricing Model | Examples | Price Range |
|------|:------------:|----------|:----------:|
| **Membership Tiers** | Subscription (weekly/monthly/yearly) | T2-T5 access | $3 - $30/month |
| **Premium Customizations** | **One-time purchase (own forever)** | PFP frames, fonts, like buttons | $0.99 - $4.99 |
| **Limited Edition Items** | Free or one-time (time-limited) | Event frames, seasonal packs | $0 - $0.99 |
| **Rank Boost** | Per-day boost (one-time) | Double rank points for X days | $1 - $5 |
| **Profile Boosting** | Per-day boost (one-time) | Featured in search for X days | $2 - $10 |
| **Post Boosting** | Per-post (one-time) | Highlighted in feed for X days | $1 - $5 |
| **User-Created Customizations** | Included in T4/T5 subscription | Custom frames, backgrounds | Included in tier |

---

## 🧠 Event Auto-Highlight Algorithm

```javascript
// Runs every 30 minutes via cron
async function calculateAutoHighlights() {
  const activeUsers24h = await db.query(
    `SELECT COUNT(*) FROM users WHERE last_active > NOW() - INTERVAL '24 hours'`
  );
  const totalUsers = await db.query(
    `SELECT COUNT(*) FROM users WHERE permanently_deleted = false`
  );
  
  const activeRatio = activeUsers24h / Math.max(1, totalUsers);
  const baseThreshold = 2.5;
  const dynamicThreshold = Math.max(0.1, baseThreshold * activeRatio);
  
  // Score all upcoming events
  const events = await db.query(`
    SELECT *, 
      ((going_count * 3) + (maybe_count * 1) + (comment_count * 2) + (share_count * 4)) 
      / GREATEST(1, EXTRACT(EPOCH FROM NOW() - created_at) / 3600) AS score
    FROM events 
    WHERE date > NOW() AND is_highlighted = false AND is_auto_highlighted = false
  `);
  
  // Auto-highlight events exceeding threshold
  for (const event of events) {
    if (event.score > dynamicThreshold) {
      await db.query(
        `UPDATE events SET is_auto_highlighted = true WHERE id = $1`, 
        [event.id]
      );
    }
  }
  
  // Keep max 5 auto-highlighted events at a time
  const autoHighlighted = await db.query(
    `SELECT id FROM events WHERE is_auto_highlighted = true ORDER BY date ASC`
  );
  if (autoHighlighted.length > 5) {
    const toRemove = autoHighlighted.slice(0, autoHighlighted.length - 5);
    for (const event of toRemove) {
      await db.query(
        `UPDATE events SET is_auto_highlighted = false WHERE id = $1`,
        [event.id]
      );
    }
  }
}
```

---

## ✅ Implementation Phases (Build Order)

### Phase 1: Project Scaffolding (Day 1)
- [ ] `npm create vite@latest` with React + TypeScript template
- [ ] Install Ionic React: `npm install @ionic/react @ionic/react-router ionicons`
- [ ] Install Capacitor: `npm install @capacitor/core @capacitor/cli`
- [ ] Initialize Capacitor: `npx cap init UCA com.uca.app`
- [ ] Install Tauri CLI: `cargo install tauri-cli`
- [ ] Initialize Tauri: `npx tauri init`
- [ ] Install Zustand: `npm install zustand`
- [ ] Install dependencies: axios, socket.io-client, bcryptjs (server), jsonwebtoken
- [ ] Create folder structure as specified above
- [ ] Set up Vite config for multi-platform
- [ ] Set up Tailwind CSS
- [ ] Install Neon: `npm install @neondatabase/serverless`
- [ ] Install Cloudinary SDK: `npm install cloudinary`
- [ ] Install Capacitor plugins: Camera, Share, Push Notifications, Haptics, Preferences

### Phase 2: Backend Foundation (Day 1-2)
- [ ] Create Express server with TypeScript in `/server`
- [ ] Set up Neon PostgreSQL connection pool
- [ ] Implement error handling middleware
- [ ] Set up Socket.io for real-time
- [ ] Set up Cloudinary upload handler
- [ ] Set up CORS, rate limiting, security headers
- [ ] Create database migration scripts
- [ ] Run migrations to create all tables
- [ ] Seed rank_definitions (20 ranks × 3 categories = 60 rows)
- [ ] Seed membership_tiers (5 tiers with prices)
- [ ] Seed tier_permissions (all features per tier)
- [ ] Seed rank_perks (all perks per rank)
- [ ] Deploy to Koyeb (or Render for simpler setup)

### Phase 3: Settings Engine + Theme System (Day 2-3)
- [ ] Build `settingsStore.ts` with all 20 free settings and their option arrays (28 options each)
- [ ] Persist settings with `@capacitor/preferences`
- [ ] Build `ThemeContext.tsx` that reads settings and applies CSS variables
- [ ] Create live preview component for settings
- [ ] Build the Settings screen with search, categories, presets
- [ ] Implement "Randomize All" and "Reset to Default" buttons
- [ ] Integrate owned_customizations check (show premium as locked with price)

### Phase 4: Auth System (Day 3-4)
- [ ] Build OTP generation and email sending (use resend.com free tier)
- [ ] Create Register screen: email → OTP → profile creation → T1 auto-assigned
- [ ] Create Login screen: email + password → JWT tokens
- [ ] Implement refresh token rotation
- [ ] Build multi-account system: one email → multiple user profiles
- [ ] Account switcher UI in profile
- [ ] Password reset flow via OTP
- [ ] Session management: see active sessions, log out remotely
- [ ] Two-factor authentication (TOTP)
- [ ] Create auth store with Zustand

### Phase 5: Rank System (Day 4-5)
- [ ] Build rank points calculation logic (engagement → points)
- [ ] Implement rank progression engine (check + update on every action)
- [ ] Build RankBadge component (shows current rank 1-20 with name)
- [ ] Build rank progression UI (progress bar to next rank, points breakdown)
- [ ] Implement rank perk gating on all features
- [ ] Add rank boost system (pay for double points, X days)
- [ ] Build rank leaderboard (optional, weekly)

### Phase 6: Membership Tier System (Day 5-6)
- [ ] Build tier application flow (user applies, admin approves)
- [ ] Subscription management: weekly/monthly/yearly billing
- [ ] Tier expiry and renewal logic
- [ ] Admin panel to assign T2-T3 (Admin) and T4-T5 (Superadmin)
- [ ] TierBadge component (shows T1-T5 with color)
- [ ] Implement tier gating on premium features
- [ ] Subscription management UI (cancel, change plan, payment history)

### Phase 7: Premium Store (Day 6-7)
- [ ] Build Premium Shop screen (browse all purchasable customizations)
- [ ] One-time purchase flow (buy once, own forever)
- [ ] Limited edition section (time-limited items with countdown)
- [ ] T4/T5 user-created customization submission form
- [ ] Admin approval queue for user-created customizations
- [ ] Custom like button shop (tier-gated styles)
- [ ] Boost shop (rank boost, profile boost, post boost)
- [ ] Payment integration (Stripe or similar)

### Phase 8: Social Feed + Posts (Day 7-9)
- [ ] Build Feed screen with infinite scroll
- [ ] Create PostCard component with like, comment, share, save buttons
- [ ] **Custom like button rendering** (check user's active style)
- [ ] Build Create Post screen (text + images from camera/gallery)
- [ ] Implement collaborator feature (search & add co-authors)
- [ ] Implement @mention tagging in captions
- [ ] Build Comments component with nested replies
- [ ] Build Share via Capacitor Share plugin (native share sheet)
- [ ] Implement Save/Bookmark posts
- [ ] Implement Draft posts (local storage)
- [ ] Implement Scheduled posts
- [ ] Content warning system (mark as sensitive)
- [ ] Post reporting with reason categories

### Phase 9: Stories + Live Streaming (Day 9-11)
- [ ] Build StoryRing component at top of feed
- [ ] 24-hour story expiry logic
- [ ] Story creation: photo/video with stickers
- [ ] Story reactions (quick emoji)
- [ ] Story viewer list
- [ ] Story highlights (permanent collection)
- [ ] Set up WebRTC for live streaming
- [ ] Build LivePlayer component
- [ ] Live chat during streams
- [ ] Co-stream with collaborators
- [ ] Save replay to profile

### Phase 10: Events System + Algorithm (Day 11-13)
- [ ] Build Event creation form (club-only)
- [ ] Event detail screen with collaborator display
- [ ] RSVP system (Going / Maybe / Not Going)
- [ ] Event sharing (native share sheet)
- [ ] Add to device calendar
- [ ] Event reminder push notifications
- [ ] Build event highlighting algorithm (see above)
- [ ] Highlighted Events section on feed
- [ ] "See All Events" full screen with calendar/list toggle
- [ ] Limited edition customization tied to events

### Phase 11: Real-time Chat (Day 13-14)
- [ ] Build Conversation list screen
- [ ] Socket.io connection management (auth, reconnection)
- [ ] Real-time message sending/receiving
- [ ] Typing indicators
- [ ] Read receipts
- [ ] Share posts/events within chat
- [ ] Image messages
- [ ] Group chats (for groups feature)
- [ ] End-to-end encryption using Signal protocol
- [ ] Self-destructing messages

### Phase 12: Explore + Search (Day 14-15)
- [ ] Full-text search across users, clubs, events, posts
- [ ] Search results with filters
- [ ] Trending section (based on recent engagement)
- [ ] Clubs grid with horizontal scroll
- [ ] Recommended users to follow (AI-powered)
- [ ] Club detail screen
- [ ] User detail screen with rank + tier badges visible

### Phase 13: Dashboard + Admin Panel (Day 15-16)
- [ ] Dashboard screen showing rank (1-20) + tier (T1-T5) side by side
- [ ] Rank progress bar + points breakdown
- [ ] Tier status, expiry date, upgrade button
- [ ] Admin Panel: Content Moderation Queue
- [ ] User Management (search, ban/mute/suspend)
- [ ] Tier Management (assign T2-T3 for Admin, T4-T5 for Superadmin)
- [ ] Club Approvals
- [ ] Report Queue
- [ ] Limited Edition item creation tool (Superadmin)
- [ ] User-Created Customization approval queue
- [ ] Analytics Dashboard

### Phase 14: Groups + Marketplace (Day 16-18)
- [ ] Create group (public/private/secret)
- [ ] Group feed, chat, events
- [ ] Marketplace listings with categories
- [ ] Marketplace browse + search + filters
- [ ] In-app messaging for inquiries

### Phase 15: Badges & Achievements (Day 18-19)
- [ ] Badge definitions (engagement milestones)
- [ ] Achievement progress tracking
- [ ] Badge display on profile
- [ ] Unlockable customizations via achievements

### Phase 16: Notifications + Desktop/Mobile Features (Day 19-21)
- [ ] In-app notification list
- [ ] Push notifications via Capacitor Push
- [ ] Desktop: System tray, multi-window, keyboard shortcuts
- [ ] Desktop: Drag & drop, file system, auto-updater
- [ ] Mobile: Biometric unlock, camera, NFC, haptics, widgets
- [ ] Mobile: Deep linking, picture-in-picture

### Phase 17: AI Assistant (Day 21-22)
- [ ] On-device TensorFlow Lite for content moderation
- [ ] Smart feed recommendations
- [ ] Event suggestion engine
- [ ] Smart @mention suggestions
- [ ] Trending topic detection

### Phase 18: Analytics + Security (Day 22-23)
- [ ] Custom telemetry to Neon DB
- [ ] Admin analytics dashboard (charts, graphs)
- [ ] Personal UCA Insights dashboard
- [ ] Security: E2EE, rate limiting, CSP, SQL injection prevention
- [ ] GDPR-compliant data export + account deletion

### Phase 19: Polish + Onboarding (Day 23-24)
- [ ] Interactive onboarding tutorial
- [ ] Empty states, error states, loading skeletons
- [ ] Offline indicator
- [ ] App icon, splash screen
- [ ] App store screenshots

### Phase 20: Testing + Deployment (Day 24-25)
- [ ] Test all systems: auth, ranks, tiers, payments, feed, chat
- [ ] Load test with simulated 1000 users (k6/Artillery)
- [ ] Android/iOS builds via Capacitor
- [ ] Linux/Windows builds via Tauri
- [ ] Deploy backend to Koyeb
- [ ] CI/CD with GitHub Actions

---

## 🚀 Getting Started (First Steps)

### 1. Initialize the Vite + React + TypeScript project
```bash
cd c:/Users/anisur205325/Documents/uca-app
npm create vite@latest . -- --template react-ts
```

### 2. Install core dependencies
```bash
npm install @ionic/react @ionic/react-router react-router-dom ionicons
npm install zustand axios socket.io-client
npm install @capacitor/core @capacitor/cli @capacitor/preferences
npm install @capacitor/camera @capacitor/share @capacitor/push-notifications @capacitor/haptics
npx cap init UCA com.uca.app
```

### 3. Set up Tailwind CSS
```bash
npm install -D tailwindcss @tailwindcss/vite
```

### 4. Delete old static website files
```bash
rm -r about clubs clubs-css clubs-js components contact css js netlify
rm index.html memberships.html robots.txt sitemap.xml
# Keep: images/, fonts/, cursors/, package.json
```

### 5. Initialize Tauri
```bash
npm install -D @tauri-apps/cli @tauri-apps/api
npx tauri init
```

### 6. Set up backend
```bash
mkdir server && cd server
npm init -y
npm install express socket.io cors bcryptjs jsonwebtoken @neondatabase/serverless cloudinary node-cron uuid
npm install -D typescript ts-node @types/express @types/cors @types/bcryptjs @types/jsonwebtoken
```

### 7. Set up Neon database
- Go to https://neon.tech and create a free account
- Create a project, get your connection string
- Add to `.env` file: `DATABASE_URL=postgresql://...`
- Run database migrations

### 8. Start building in order
**Phase 2 (Settings Engine) → Phase 3 (Auth) → Phase 4 (Ranks) → Phase 5 (Tiers) → Phase 6 (Premium Store) → rest**

---

## 🆓 Free Infrastructure Limits

| Service | Limit | Our Need | Verdict |
|---------|-------|---------|---------|
| **Koyeb** | 1GB RAM, 100GB bandwidth, always-on | ~500MB, ~50GB | ✅ |
| **Neon** | 500MB DB, 100 compute hrs/month | ~100MB, auto-pause when idle | ✅ |
| **Cloudinary** | 25GB storage, 25GB bandwidth | ~2GB, ~10GB | ✅ |
| **Stripe** (payments) | 2.9% + $0.30 per transaction | Minimal transactions early on | ✅ (pay-as-you-earn) |

---

## 🛠 Key Commands Reference

```bash
# Development
npm run dev              # Start Vite dev server
cd server && npm run dev # Start backend server

# Mobile builds
npx cap sync android     # Sync Capacitor with Android
npx cap open android     # Open Android Studio
npx cap sync ios         # Sync Capacitor with iOS
npx cap open ios         # Open Xcode

# Desktop builds
npx tauri dev            # Run Tauri desktop app in dev mode
npx tauri build          # Build Tauri desktop app for production

# Backend deployment
# Push server/ directory to Koyeb via GitHub
```

---

## 📝 Notes for the Development Team

1. **Start with the Settings Engine (Phase 3)** — It's the most unique feature. All 20 free customizations with 28 options each.
2. **Three independent systems**: Ranks (free, engagement), Tiers (paid, subscription), Customizations (one-time buy). They don't block each other — a Rank 20 user can be T1.
3. **Rank names differ per category** but the structure (20 ranks, points thresholds) is identical. Just swap the name array.
4. **T1 is always free** and auto-assigned on registration. T2-T3 given by Admin. T4-T5 given by Superadmin only.
5. **Customizations are buy-once-own-forever** except for membership tiers and boosts which are time-based.
6. **Limited edition items** have an expiry date in the DB. The frontend should show countdown timers.
7. **User-created customizations** (T4: 1 slot, T5: 5 slots) go through admin approval before activation.
8. **Custom like button** — render the user's active style on all like buttons throughout the app.
9. **Use the existing assets** — All UCA logos, fonts, and cursors are already in `public/`.
10. **Test with 1000 simulated users** using k6 or Artillery before launch.

---

*Generated from the UCA Universal App planning conversation — May 21, 2026*