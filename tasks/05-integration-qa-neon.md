# Task 05 — Final App Integration, Dual-Theme QA & Production Build Verification
**Assigned Provider & Model:** `Grok Build` -> `Gemini 4 Neon (Medium)` *(or `Antigravity` -> `Gemini 4 Hydrogen (Medium)` if Grok Build is near limit)*
**Run Phase:** Phase 3 (After T01, T02, T03, T04 are complete)
**Exclusive File Ownership:** `src/app/page.tsx` (and minor integration fixes only if needed)

## Objective
Wire all 5 tabs inside `AppShell` in `src/app/page.tsx`, verify zero TypeScript/build errors, and inspect both **Dark Luxury** and **Light Minimal** themes across mobile (`375px`) and desktop (`1280px`).

## Deliverables
1. **`src/app/page.tsx`:**
   - Mount `GamoProvider` -> `AppShell` -> render active tab (`WalkHubView`, `SneakerLockerView`, `ChallengesView`, `MarketView`, `ClubView`) with smooth transitions and zero layout shift.
2. **Verification & QA:**
   - Run `npx tsc --noEmit 2>&1 | head -c 4000` (must pass with 0 errors).
   - Run `npm run build 2>&1 | tail -c 4000` (must succeed cleanly).
   - Verify: English digits (`0-9`) everywhere, zero indoor/treadmill UI, working Dark ↔ Light theme toggle, working Live Walk Simulator + Story Card PNG export, working Weekly Cashout Pool burn.
3. **Queue Completion:**
   - Mark all tasks `DONE` in `tasks/QUEUE.md` and set `LOOP_STATUS: PAUSED`.
   - Report final summary in <= 5 lines.
