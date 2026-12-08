# AGENTS.md — Persian STEPN Web App (Multi-Agent Playbook)

## 1. Mission & Core Standards
This repository is orchestrated by **Gemini 4 Neon** (Master Architect, Design Director, Reviewer) and executed in parallel inside **T3 Code** using **Grok Build**, **Gemini 4 Hydrogen**, and **Codex**.

Baseline product rules (updated once the full product brief is locked in `DESIGN.md`):
- **Mobile-first Persian RTL (`dir="rtl"`, `lang="fa"`)** with crisp tabular Persian numerals and zero horizontal scroll at `360px`–`430px`.
- **High-craft visual design:** Follow `DESIGN.md` strictly. Avoid generic AI-slop templates, unnecessary shadows, or cluttered chrome.
- **Performance & ergonomics:** Target `LCP < 1.5s`, `CLS < 0.02`, touch targets `>= 44×44px` with `>= 8px` spacing, visible focus rings, and `prefers-reduced-motion` support.

## 2. 3-Bucket Provider Isolation & Quota Routing (CRITICAL)
T3 Code has **3 independent quota pools**: `Antigravity`, `Codex`, and `Grok Build`. Every model invoked inside `Grok Build` drains the **same shared Grok Build quota**.

**STRICT PROVIDER RULE:**
- **NEVER run `Gemini 4 Hydrogen` or `GPT-*` through `Grok Build`!**
- Always call `Gemini 4 Hydrogen` via **`Antigravity`** (its own Google quota).
- Always call `GPT-6.2 Sol` via **`Codex`** (its own ChatGPT quota).
- Reserve **`Grok Build`** exclusively for models unavailable in the other two providers (`Claude Haiku/Sonnet/Opus/Fable`, `Gemini 4 Neon`, `Grok 4.7`, `Composer 2.5`).

| Quota Bucket (Provider) | Model (Default: `Medium` Effort) | Role & Best Assigned Tasks |
|---|---|---|
| **1. `Antigravity` (Google Pool)** | `Gemini 4 Hydrogen` | **Main Orchestrator + primary high-volume workhorse** (interactive components, state, pages, QA) — protects Grok Build pool |
| **2. `Grok Build` (Shared Pool — Exclusive Models Only)** | `Claude Haiku 5.5` / `Composer 2.5` / `Grok 4.7` (fast UI) → `Claude Sonnet 5.5` / `Opus 5.5` / `Gemini 4 Neon` (flagship luxury UI & core logic) → `Claude Fable 5.2` (hardest blockers) | Luxury UI craft, animations, parallel UI sections, complex features (NEVER invoke Hydrogen or GPT here!) |
| **3. `Codex` (ChatGPT Pool)** | `GPT-6.2 Sol` | **Reserve for user's other projects** — escalate ONLY for stubborn TS/build/architecture blockers |

## 3. Strict File Ownership (Zero Merge Conflicts)
- Phase 1 defines canonical TypeScript types (`src/types/*`), data/contracts, and shared stores before Phase 2 parallel work begins.
- Every task file in `tasks/` explicitly declares its **Exclusive File Ownership** and **DO NOT EDIT** boundaries. Never modify files outside your assigned boundary.

## 4. Autonomous Event-Driven Loop (`tasks/QUEUE.md`)
All agents use `tasks/QUEUE.md` as the single source of truth:
1. **Check `LOOP_STATUS` first:** If `PAUSED`, stop immediately and do not start new tasks.
2. **On task completion:** Update your row in `tasks/QUEUE.md` to `READY_FOR_REVIEW` (or `DONE` after passing verification) and add a 1-line note under `Agent Handoff Log`.
3. **Event-driven chaining:** Use `delegate_task` so the orchestrator sleeps at **0 idle tokens** until the child finishes. Never poll running child agents.
4. **Auto-pause:** When all queued tasks reach `DONE`, set `LOOP_STATUS: PAUSED` automatically.

## 5. Verification Checklist Before Completing Any Task
1. `npx tsc --noEmit 2>&1 | head -c 4000` passes with 0 errors.
2. `npm run build 2>&1 | tail -c 4000` succeeds cleanly.
3. No horizontal overflow on `360px` / `375px` mobile viewports.
4. All icon-only buttons have `aria-label`, visible focus rings, and `>= 44×44px` touch area.

## 6. Token Efficiency & Quota Protection (Strict — Avoid Rate Limits)
Follow these rules on every turn to cut token burn by 50–70% and avoid hitting account limits:
1. **Default Effort = `Medium` (Never `High`/`Max` by default):** High/Max thinking burns 2–4× more tokens. Use `Low`/`Medium` for all routine UI and scaffolding; bump to `High` ONLY for hard debugging.
2. **Protect Frontier Quotas:** Run the T3 Code orchestrator on **`Gemini 4 Hydrogen (Medium)`** (Antigravity) and route ~80% of build volume to **Tier 0–1** (`Hydrogen`, `Grok 4.7`, `Composer 2.5`, `Haiku 5.5`). Reserve `Opus 5.5`, `Neon`, `Fable 5.2`, and `Codex` strictly for complex core logic or stubborn bugs.
3. **Byte-Cap All Command Output:** Always cap shell output (`npm run build 2>&1 | tail -c 4000`, `npx tsc --noEmit 2>&1 | head -c 4000`, `git status -s`, `git diff --stat`).
4. **Zero Exploratory Waste (Selective Reads):** Never read `node_modules/`, `.next/`, `dist/`, lockfiles, or unrelated folders. Pass exact target file paths in every `delegate_task` brief and read only needed line ranges.
5. **Terse Handoff Reports (<= 5 Lines):** Return ONLY changed file paths, `typecheck`/`build` status, and blockers—no code dumps or essays. Never poll running children.
