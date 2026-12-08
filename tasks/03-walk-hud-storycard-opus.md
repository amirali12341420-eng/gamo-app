# Task 03 — Flagship Outdoor Walk Hub, Live GPS HUD & Luxury Instagram Story Run Card
**Assigned Provider & Model:** `Grok Build` -> `Claude Opus 5.5 (Medium)` *(Exclusive Grok Build model for flagship luxury UI craft)*
**Run Phase:** Phase 2 (Parallel with Task 02 & Task 04)
**Exclusive File Ownership:** `src/components/walk/*`
**DO NOT EDIT:** `src/types/*`, `src/data/*`, `src/lib/*`, `src/store/*`, `src/components/layout/*`, `src/components/club/*`, `src/components/sneakers/*`, `src/components/challenges/*`, `src/components/market/*`

## Objective
Build the iconic centerpiece of **گامو (`GAMO`)**: the outdoor-only **Walk Hub (`حرکت`)**, **Live Outdoor GPS HUD**, and the viral **Luxury Instagram Story Run Card** (`1080×1920` Canvas PNG exporter). Remember: **NO indoor or treadmill mode!**

## Deliverables
1. **`src/components/walk/WalkHubView.tsx`:**
   - **Active Sneaker Luxury Showcase:** Architectural card on `--bg-surface` showing active sneaker silhouette/visual, rarity badge in `--accent-luxury`, optimal speed band (e.g. `4–10 km/h`), level (`LVL 12`), and 4 crisp stat bars (`بهره‌وری`, `شانس`, `استایل`, `کارما`).
   - **Energy & 14-Day Fitness Level Strip:**
     - Precision energy progress bar (`4.5 / 6.0 انرژی`) with `12h` recharge countdown.
     - 14-day Fitness Level badge (`آماده • 150%` or `شروع • 100%`) with streak counter (`14 روز متوالی`).
   - **Primary Kinetic CTA:** Full-width high-contrast **`شروع حرکت در فضای باز`** button (`bg-[var(--accent-kinetic)] text-[var(--accent-on-kinetic)]`, `min-h-[56px]`, `font-extrabold`), plus subtle outdoor-GPS integrity note (`فقط فضای باز • GPS فعال`).
   - **Recent Outdoor Walks List:** Clean minimal history rows with tap-to-open Story Card.
2. **`src/components/walk/LiveWalkHud.tsx`:**
   - Fullscreen luxury dark/theme telemetry HUD when a walk is active:
     - Top status: GPS signal lock indicator, SMAC green dot (`104/120`), and subtle **"حالت شبیه‌ساز تست / GPS واقعی"** toggle so the MVP can be tested smoothly indoors on a laptop or outdoors on a phone!
     - Oversized `tabular-nums` English telemetry: **Distance (`km`)**, **Pace (`km/h`)** with live **Optimal Speed Zone bar** (highlights green/kinetic when inside sneaker's optimal speed!), **Timer (`MM:SS`)**, **Energy Burned**, and **Live `PULSE` Earned**.
     - Live minimal **SVG GPS Route Trail** drawing smoothly in real time.
     - Hold/Tap **توقف و پایان حرکت** button -> calls `completeWalkSession()` and opens `StoryCardModal`.
3. **`src/components/walk/StoryCardModal.tsx`:**
   - Displays a museum-grade **Luxury Glass Instagram Story Card** (`9:16` preview) showing: `GAMO` wordmark, SVG route polyline, distance (`km`), pace (`km/h`), duration, `+PULSE`, active sneaker tier, and `GAMO CLUB` champagne-gold seal.
   - Real HTML5 Canvas generator button: **`دانلود کارت استوری (PNG)`** that exports a crisp `1080×1920` PNG image client-side with zero server calls!

## Acceptance Criteria
- Zero indoor/treadmill options anywhere. Strict English digits (`0-9`) with `tabular-nums`.
- Flawless contrast in both `dark` and `light` themes.
- `npx tsc --noEmit 2>&1 | head -c 4000` passes with 0 errors. Report in <= 5 lines.
