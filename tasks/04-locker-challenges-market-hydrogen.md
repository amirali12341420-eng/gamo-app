# Task 04 — Sneaker Locker (Level-Up/Recycle/Boxes), PvP Commitment Pools & 3-Tab Market
**Assigned Provider & Model:** `Antigravity` -> `Gemini 4 Hydrogen (Medium)` *(Google quota pool — do NOT run through Grok Build)*
**Run Phase:** Phase 2 (Parallel with Task 02 & Task 03)
**Exclusive File Ownership:** `src/components/sneakers/*`, `src/components/challenges/*`, `src/components/market/*`
**DO NOT EDIT:** `src/types/*`, `src/data/*`, `src/lib/*`, `src/store/*`, `src/components/layout/*`, `src/components/club/*`, `src/components/walk/*`

## Objective
Build the three core economic & progression tabs of **گامو (`GAMO`)** — strictly implementing the locked Hybrid Economy (Toman + PULSE, no Haus rental, Recycle Sneaker, PvP Commitment Pools, Sponsor Club, and Weekly 20% Profit Cashout Pool).

## Deliverables
1. **`src/components/sneakers/SneakerLockerView.tsx`:**
   - Owned sneakers list/grid with active selection (`انتخاب برای حرکت`), rarity badge (`استارتر / معمولی / کمیاب / نادر / حماسی`), speed range (`km/h`), bonus energy (`+2 انرژی دائمی`), and 4 stat bars.
   - **Level-Up Action:** Spend `PULSE` to level up a sneaker (`calculateLevelUpCostPulse`), boosting stats immediately with crisp visual feedback.
   - **4 Mystery Box Slots:** Show active/empty slots, tap to open ready box with `PULSE` and reveal a `Raw Stone` / `Gem` or bonus `PULSE`.
   - **Recycle Sneaker Modal:** Burn any non-starter extra sneaker -> grants `+45 انرژی اضافه` + `1 سنگ ارتقا` (with clear confirmation step).
2. **`src/components/challenges/ChallengesView.tsx`:**
   - **PvP Commitment Pools (استخر چالش تعهدی):** Cards for 7-day & monthly challenges (e.g., `100,000 تومان` entry, total pool in Toman, active finishers count, transparent `8% کارمزد پلتفرم`, estimated payout per finisher, and 1-tap `ورود به چالش` deducting from Toman wallet).
   - **Weekly Free League Leaderboard:** Crisp ranked list (Rank `#1`–`#8`, runner name, km, Karma badge, weekly prize).
3. **`src/components/market/MarketView.tsx`:**
   - Clean 3-tab segmented switcher:
     1. **`بازارچه کفش`:** Filter by rarity/type, buy sneakers in Toman (`formatToman`), shows transparent marketplace fee based on user's subscription (`6%` / `4%` / `3%`).
     2. **`باشگاه جوایز`:** Redeem `PULSE` for real Iranian sponsor rewards (internet packs, gym passes, coffee/apparel vouchers) with instant voucher code modal!
     3. **`استخر نقدی هفتگی`:** Shows the live weekly cashout pool (`18,500,000 تومان` from 20% real platform profit), interactive `PULSE` burn slider, live Toman share calculator (`calculateCashoutEstimateToman`), and 1-tap **`سوزاندن پالس و دریافت تومان`** action that credits the user's Toman wallet!

## Acceptance Criteria
- Strict English digits (`0-9`) with `tabular-nums`, IRANYekan weight hierarchy, clean Dual-Theme (`dark` + `light`) styling.
- `npx tsc --noEmit 2>&1 | head -c 4000` passes with 0 errors. Report in <= 5 lines.
