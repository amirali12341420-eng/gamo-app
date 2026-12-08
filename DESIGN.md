# DESIGN.md — گامو (GAMO) Luxury Outdoor Move-to-Earn Design System

## 1. Brand Essence & Aesthetic Direction
**Brand:** `گامو` (`GAMO`) | **In-App Coin:** `پالس` (`PULSE`) | **Cash Currency:** `تومان`
**Visual Benchmark:** **WHOOP × Equinox × Apple Watch Ultra × Nike Run Club Black Edition**.
- Quiet, architectural **Dark Luxury Sports** — disciplined matte obsidian surfaces, brushed champagne-gold club accents, and a single razor-sharp electric-lime kinetic accent strictly reserved for live movement, active energy, and primary CTAs.
- **Zero generic AI/gaming clutter:** No loud neon rainbow gradients, no childish cartoons, no heavy drop-shadows, no indoor/treadmill UI.
- **Dual-Theme Built-In from Day 1:** Every component consumes semantic CSS custom properties so `[data-theme="dark"]` (primary luxury) and `[data-theme="light"]` (secondary energetic minimal) switch instantaneously with zero broken contrast.

---

## 2. Color Tokens

### Primary Theme — Dark Luxury (`[data-theme="dark"]`)
- `--bg-canvas`: `#08090C` (Matte obsidian)
- `--bg-surface`: `#111318` (Machined titanium card ground)
- `--bg-elevated`: `#191C24` (Elevated modal / pill surface)
- `--ink-primary`: `#F5F5F3` (Crisp platinum)
- `--ink-secondary`: `#C5C8D0` (Body copy)
- `--ink-muted`: `#8A8F9D` (Labels & metadata — >= 5.5:1 contrast)
- `--accent-kinetic`: `#C8FF00` (Electric lime — ONLY for `شروع حرکت`, live GPS active state & energy progress)
- `--accent-on-kinetic`: `#08090C` (High-contrast obsidian ink on lime)
- `--accent-luxury`: `#D4B886` (Brushed champagne gold — GAMO Club, Metal NFC Lace Tag, Rare/Epic badges & Weekly Cashout Pool)
- `--accent-danger`: `#FF4D4F` (SMAC Red Light / Overheat warning)
- `--border-hairline`: `rgba(255, 255, 255, 0.08)`

### Secondary Theme — Light Energetic Minimal (`[data-theme="light"]`)
- `--bg-canvas`: `#F7F7F4` (Crisp gallery stone)
- `--bg-surface`: `#FFFFFF` (Pure white card)
- `--bg-elevated`: `#EFEFEA` (Subtle elevated pill)
- `--ink-primary`: `#0E1014` (Deep carbon)
- `--ink-secondary`: `#383C46`
- `--ink-muted`: `#636875`
- `--accent-kinetic`: `#0E1014` (High-contrast obsidian CTA with `#9BE000` kinetic highlight)
- `--accent-on-kinetic`: `#FFFFFF`
- `--accent-luxury`: `#9A7840` (Deep architectural bronze-gold)
- `--accent-danger`: `#D92D20`
- `--border-hairline`: `rgba(14, 16, 20, 0.09)`

---

## 3. Typography & Persian RTL System
- **Font:** **`IRANYekanX` / `IRANYekan`** (multi-weight: `300 Light`, `400 Regular`, `500 Medium`, `600 DemiBold`, `700 Bold`, `800 ExtraBold`, `900 Black`) loaded via `@font-face` (`local("IRANYekanX")`, `local("IRANYekan")`, plus `/fonts/iranyekan/*.woff2` when present) with `Vazirmatn` fallback so it never breaks. Use deliberate weight contrast (`300/400` metadata, `500/600` labels, `700/800/900` hero telemetry & headlines).
- **Direction:** `<html lang="fa" dir="rtl">` throughout.
- **Numerals (STRICT):** Always render **English digits (`0-9`)** everywhere (`en-US` formatting, e.g., `149,000 تومان`, `5.42 km/h`, `150%`, `100/120`) with `font-variant-numeric: tabular-nums` so live telemetry numbers never jitter while walking. NEVER convert numbers to Persian digits (`۰-۹`).
- **Hierarchy:** Oversized bold live telemetry (`44px–56px` weight `800–900` for distance/pace during active walk), crisp `18px–22px` weight `700` section headers, `13px–14px` weight `400/500` body, `11px` weight `400` understated metadata.

---

## 4. Core 5-Tab Mobile Architecture (Thumb-Zone Ergonomics)
Mobile container fills `100%` on phones and centers cleanly in a sleek `max-w-[430px]` luxury mobile frame on desktop (with subtle desktop ambient backdrop):

1. **`حرکت` (Outdoor Walk Hub — Home):**
   - Slim luxury top bar: Toman + PULSE balances, SMAC Turing Score green dot (`۱۰۰/۱۲۰`), quick theme switcher.
   - Hero Active Sneaker Card (tier badge, optimal speed range, level, 4 stat bars) + **Energy Ring/Bar** + **14-day Fitness Level pill** (`شروع ۱۰۰٪` / `آماده ۱۵۰٪`).
   - Primary kinetic CTA: **`شروع حرکت در فضای باز`** → transitions into **Live Outdoor GPS HUD** (real-time pace zone indicator, distance, timer, PULSE earned, SVG GPS route, outdoor-only notice, Demo/Live toggle) → finishes with **Luxury Instagram Story Run Card** modal (one-tap PNG download!).
2. **`کفش‌ها` (Sneaker Locker):**
   - Owned sneakers gallery, 4 stats (`بهره‌وری / شانس / استایل / کارما`), Level-Up with PULSE, **4 Mystery Box slots** (open boxes → Raw Stones / Gems), and **Recycle Sneaker** flow (burn extra sneaker → Energy Pack + Raw Stone).
3. **`چالش‌ها` (PvP Commitment Pools & League):**
   - Live Toman-staked **7-day & monthly commitment pools** (shows entry stake, total pool, active finishers, transparent 8% platform fee, join button) + **Weekly Free League Leaderboard**.
4. **`مارکت` (Marketplace, Sponsor Club & Weekly Cashout Pool):**
   - Tab 1: **بازارچه کفش و Gem** (buy/sell in Toman with 6% / 3–4% fee).
   - Tab 2: **باشگاه جوایز اسپانسری** (redeem PULSE for real Iranian brand vouchers, gyms, cafes & mobile internet).
   - Tab 3: **استخر نقدی هفتگی** (20% real platform profit pool — burn PULSE to claim Toman share with live calculator!).
5. **`کلاب` (GAMO Club, Subscriptions & Metal NFC Lace Tag):**
   - Subscription plans (`رایگان` / `پلاس ۱۴۹,۰۰۰ تومان` / `پرو ۲۹۹,۰۰۰ تومان`).
   - **Metal NFC Lace Tag** luxury metallic card preview (shows unlock requirement: Pro or Level 10+, tap to preview public NFC runner profile & claim/order).
   - **SMAC Turing Score** health panel (`۰–۱۲۰`) + **Dark / Light Theme Switcher**.

---

## 5. Craft Floor (Mandatory Before Every Merge)
- Minimum touch target `44×44px` with `>= 8px` gap (`gap-2`).
- Zero horizontal scroll at `360px` and `375px`.
- Respect `prefers-reduced-motion` and keep animations crisp (`180ms–260ms`, `cubic-bezier(0.22, 1, 0.36, 1)`).
