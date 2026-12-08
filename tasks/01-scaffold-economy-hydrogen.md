# Task 01 — Next.js 15 Scaffold, Dual-Theme Tokens, IRANYekan Font, Economy Math & Store
**Assigned Provider & Model:** `Antigravity` -> `Gemini 4 Hydrogen (Medium)` *(Google quota pool — do NOT run through Grok Build)*
**Run Phase:** Phase 1 (Run FIRST and verify `npm run build` before starting Phase 2 parallel tasks)
**Exclusive File Ownership:** `package.json`, `next.config.ts`, `tsconfig.json`, `src/app/layout.tsx`, `src/app/globals.css`, `src/types/*`, `src/data/*`, `src/lib/*`, `src/store/*`

## Objective
Bootstrap the **گامو (`GAMO`)** luxury outdoor Move-to-Earn Next.js 15 (App Router, TypeScript strict, Tailwind CSS v4) foundation with Dual-Theme CSS tokens (`dark` primary luxury + `light` secondary minimal), multi-weight **IRANYekan** font setup, **English digits (`0-9`)** everywhere, and complete interactive economy state.

## Deliverables
1. **Next.js 15 + Tailwind v4 + `lucide-react`:**
   - Initialize Next.js App Router project (`package.json` with `dev`, `build`, `start`, `typecheck` scripts).
   - Configure `src/app/layout.tsx` with `<html lang="fa" dir="rtl" data-theme="dark">`, `Vazirmatn` fallback via `next/font/google`, and Persian SEO metadata for **گامو | کلاب حرکت و پاداش**.
   - In `src/app/globals.css`:
     - Define `@font-face` rules for `IRANYekan` across weights `300, 400, 500, 600, 700, 800, 900` checking `local("IRANYekanX")`, `local("IRANYekan")`, `local("IRANYekanWeb")` first (with fallback to `var(--font-vazirmatn), system-ui`).
     - Implement ALL exact CSS variables from `DESIGN.md` for both `[data-theme="dark"]` (default) and `[data-theme="light"]`.
     - Add `.tabular-nums` (`font-variant-numeric: tabular-nums; direction: ltr; unicode-bidi: embed;` helper for clean English telemetry numbers inside RTL).

2. **Canonical Types (`src/types/gamo.ts`):**
   - `ThemeMode = "dark" | "light"`
   - `AppTab = "walk" | "sneakers" | "challenges" | "market" | "club"`
   - `SubscriptionTier = "free" | "plus" | "pro"`
   - `SneakerType = "walker" | "jogger" | "runner" | "trainer"`
   - `SneakerRarity = "starter" | "common" | "uncommon" | "rare" | "epic"`
   - `FitnessStage = "soft" | "sore" | "strong"`
   - `SneakerStats = { efficiency: number; luck: number; charm: number; karma: number }`
   - `Sneaker`: `id`, `name`, `code`, `type`, `rarity`, `level`, `maxLevel`, `bonusEnergy`, `minSpeedKmh`, `maxSpeedKmh`, `stats: SneakerStats`, `accentHex`, `isStarter?: boolean`, `priceToman?: number`
   - `MysteryBox`: `id`, `rarity`, `unlockReady: boolean`, `costPulse: number`
   - `PvpChallenge`: `id`, `title`, `subtitle`, `durationDays`, `dailyTargetSteps`, `entryToman`, `totalPoolToman`, `participants`, `activeFinishers`, `platformFeePercent`, `joined: boolean`, `completedDays: number`
   - `SponsorReward`: `id`, `brand`, `title`, `category`, `costPulse`, `badge`, `remaining`
   - `WalkRecord`: `id`, `dateLabel`, `distanceKm`, `durationSec`, `avgSpeedKmh`, `energySpent`, `pulseEarned`, `sneakerName`, `sneakerRarity`, `points: { x: number; y: number }[]`

3. **Formatting & Economy Helpers (`src/lib/economy.ts`):**
   - **STRICT ENGLISH DIGITS (`0-9`):**
     - `formatToman(amount: number): string` -> e.g. `149,000 تومان` (uses `en-US` Intl.NumberFormat, NEVER Persian digits!)
     - `formatPulse(amount: number): string` -> e.g. `1,250 PULSE`
     - `formatDecimal(value: number, digits?: number): string` -> English digits
   - `SUBSCRIPTION_PLANS`: `free` (`0` Toman, `2` daily energy, `1` box slot, `6%` market fee), `plus` (`149,000` Toman, `6` daily energy, `2` box slots, `4%` fee), `pro` (`299,000` Toman, `12` daily energy, `4` box slots, `3%` fee).
   - `getFitnessMultiplier(streakDays: number): { stage: FitnessStage; label: string; multiplier: number }` (`soft: 1.0`, `sore: 0.5`, `strong (14+): 1.5`).
   - `calculateLevelUpCostPulse(level: number): number`
   - `calculateCashoutEstimateToman(burnPulse: number, weeklyPoolToman: number, totalBurnedPoolPulse: number): number`

4. **Rich Initial Data (`src/data/gamo.ts`):**
   - 2 starter/owned sneakers (1 free Starter Walker + 1 Common Jogger so users can test switching & recycling immediately), 6 Marketplace sneakers (Common `450,000` to Epic `9,800,000` Toman), 3 Mystery Boxes, 4 PvP Commitment Challenges (`50,000` to `500,000` Toman stakes, transparent `8%` fee), 6 Iranian Sponsor Rewards (internet packs, gym passes, coffee/apparel vouchers), Weekly Leaderboard (8 runners), and Weekly Cashout Pool (`18,500,000` Toman from 20% platform profit).

5. **Interactive Store (`src/store/gamo.tsx`):**
   - `GamoProvider` + `useGamo()` persisted to `localStorage` (`gamo-state-v1`):
     - `theme`, `toggleTheme`, `activeTab`, `setActiveTab`
     - `tomanBalance`, `pulseBalance`, `turingScore` (default `104`), `streakDays` (default `14` or toggleable), `subscription`, `upgradeSubscription`
     - `energyCurrent`, `energyMax` (computed from subscription + active sneaker `bonusEnergy`), `sneakers`, `activeSneakerId`, `setActiveSneakerId`, `levelUpSneaker`, `recycleSneaker`
     - `mysteryBoxes`, `openMysteryBox`, `marketSneakers`, `buyMarketSneaker`
     - `challenges`, `joinChallenge`, `rewards`, `redeemReward`, `burnPulseForCashout`
     - `walkHistory`, `completeWalkSession`, `nfcTagClaimed`, `claimNfcTag`

## Acceptance Criteria
- `npx tsc --noEmit 2>&1 | head -c 4000` passes with 0 errors.
- `npm run build 2>&1 | tail -c 4000` succeeds.
- Report back in <= 5 lines.
