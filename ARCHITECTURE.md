# ARCHITECTURE.md — گامو (GAMO) High-Scale Move-to-Earn Web App

## 1. Strategic Architecture Goals
**GAMO (`گامو`)** is engineered as a **mobile-first luxury outdoor Move-to-Earn web app (PWA)** with viral growth mechanics (Metal NFC Lace Tag + Luxury Instagram Story Run Cards) and a clean path to handle **100,000+ concurrent outdoor walkers** without bottlenecks or economic collapse.

---

## 2. MVP Tech Stack (Built Now in This Repo)
- **Framework:** Next.js 15+ (App Router, React 19, TypeScript strict mode)
- **Styling & Dual-Theme System:** Tailwind CSS v4 + CSS custom properties (`[data-theme="dark"]` primary luxury obsidian + `[data-theme="light"]` secondary energetic minimal)
- **Typography:** `Vazirmatn` (variable 400–800) with tabular Persian numerals (`font-feature-settings: "tnum", "ss01"`)
- **Icons:** `lucide-react` (`strokeWidth={1.4}` refined architectural icons)
- **Outdoor GPS & Wake Lock Engine:**
  - Native Web `Geolocation API` (`watchPosition`, `enableHighAccuracy: true`) + `Screen Wake Lock API` (outdoor-only; zero indoor/treadmill mode).
  - Built-in **Live Outdoor Simulator Mode** for instant MVP testing (simulates realistic pace, GPS SVG polyline route, energy burn, PULSE minting, and SMAC Turing Score checks).
- **Viral Story Card Exporter:** Pure client-side HTML5 Canvas exporter (`1080×1920` PNG) generating zero-server-cost luxury Instagram Story Run Cards with route trace, stats, sneaker tier, and GAMO Club badge.
- **Clean Service Boundary (`src/services/*`):**
  - All state transitions (walk session, sneaker level-up/recycle, PvP pool entry, marketplace trade, weekly cashout pool claim, subscription upgrade) go through typed service interfaces backed by `localStorage` in MVP — allowing Phase 2 backend cutover with zero UI rewrite.

---

## 3. High-Concurrency Production Architecture (Viral Scale: 100K+ Concurrent Users)
When moving from MVP to live production in Iran:

1. **Edge & CDN Layer (ArvanCloud / Cloudflare):**
   - Serves static Next.js assets, PWA shell, and Sneaker/Avatar media from edge PoPs (< 50ms TTFB on Iranian 4G networks).
   - Rate-limiting & WAF rules at edge to block bot farms.
2. **Stateless API + Event-Driven GPS Telemetry:**
   - Mobile clients batch GPS coordinates every **10–15 seconds** (not 1s) to cut server write load by 90%.
   - Batches land in **Redis Streams / Kafka** instead of writing directly to PostgreSQL.
3. **Storage & Financial Integrity Tier:**
   - **PostgreSQL (Double-Entry Ledger):** Authoritative ACID ledger for **Toman wallet**, **PULSE balance**, **PvP Commitment Escrow Pools**, and **Marketplace Trades** (integer Toman values only — never floats).
   - **Redis:** Hot cache for active energy bars, 12-hour recharge timers, real-time PvP leaderboards (`ZSET`), and session locks.
   - **TimescaleDB / PostGIS:** Compressed historical GPS polylines for route replay & Story Card generation.
4. **Async SMAC Anti-Cheat Pipeline:**
   - Background workers analyze completed outdoor sessions for vehicle speed anomalies (> 22 km/h sustained), GPS teleportation jumps, mock-location flags, and multi-account patterns.
   - Updates user **Turing Score (0–120)**: `81–120` (Green — full withdrawal/market access), `0–80` (Red — withdrawal hold pending review).
5. **Iranian Payment, Auth & Native Path:**
   - Passwordless SMS OTP login (e.g., Kavenegar).
   - Iranian payment gateways (Zarinpal / Shaparak) for Plus/Pro subscriptions, marketplace escrow, and PvP stakes.
   - **Native Mobile Wrapper:** Same Next.js PWA codebase wraps cleanly into **Capacitor (iOS/Android)** for true background GPS tracking + NFC Lace Tag scanning when launching on Cafe Bazaar / Myket / App Store.

---

## 4. Target Directory & File Ownership Blueprint (Zero Merge Conflicts)
- `src/types/*`, `src/data/*`, `src/lib/*`, `src/store/*` — Core domain types, GAMO economy math, mock catalog/challenges/rewards, persistent app store (Phase 1)
- `src/components/layout/*`, `src/components/club/*` — Mobile App Shell, Top Luxury Bar, 5-Tab Thumb-Zone Nav, GAMO Club Subscription + Metal NFC Lace Tag showcase + Theme Switcher
- `src/components/walk/*` — Outdoor Home Dashboard, Energy & 14-Day Fitness Level HUD, Live GPS Walk Session + Speed Zone Gauge, End-of-Walk Luxury Instagram Story Card Exporter
- `src/components/sneakers/*`, `src/components/market/*`, `src/components/challenges/*` — Sneaker Locker (4 types, 4 stats, Level-Up, Mystery Box, Recycle), PvP Commitment Pools & Leaderboard, Marketplace + Sponsor Rewards + Weekly Cashout Pool (20% profit share)
- `src/app/*` — App Router pages wiring all modules + final Dual-Theme QA
