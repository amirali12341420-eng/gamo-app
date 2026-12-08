# AGENTS.md — Persian STEPN Web App (Multi-Agent Playbook)

## 1. Mission & Core Standards
This repository is orchestrated by **Gemini 4 Neon** (Master Architect, Design Director, Reviewer) and executed in parallel inside **T3 Code** using **Grok Build**, **Gemini 4 Hydrogen**, and **Codex**.

Baseline product rules (updated once the full product brief is locked in `DESIGN.md`):
- **Mobile-first Persian RTL (`dir="rtl"`, `lang="fa"`)** with crisp tabular Persian numerals and zero horizontal scroll at `360px`–`430px`.
- **High-craft visual design:** Follow `DESIGN.md` strictly. Avoid generic AI-slop templates, unnecessary shadows, or cluttered chrome.
- **Performance & ergonomics:** Target `LCP < 1.5s`, `CLS < 0.02`, touch targets `>= 44×44px` with `>= 8px` spacing, visible focus rings, and `prefers-reduced-motion` support.

## 2. Benchmark-Driven Agent Routing & Quota Policy
Route every task by complexity so we get maximum quality while preserving **Codex** quota for truly heavy work:

| Tier | Agent & Model | Coding Agent Index | Best Assigned Tasks | Quota Policy |
|------|---------------|-------------------|---------------------|--------------|
| **Tier 1 (High-Volume UI)** | **Grok Build (`Grok 4.7`)** | **42** | Well-scoped UI components, layout blocks, headers/footers, cards, static pages, CSS/RTL styling & copy | **Use liberally** whenever spec & types are clear |
| **Tier 2 (Core Interactive & Integration)** | **Antigravity (`Gemini 4 Hydrogen`)** | **52** | Interactive components, game/animation loops, sheets/modals, state wiring, page integration, multi-file refactors, QA & orchestration | **Primary heavy workhorse** |
| **Tier 3 (Heavy Escalation Only)** | **Codex (`GPT-6.2 Sol`)** | **50** (Terminal-Bench 60.6%, Intelligence 57) | Complex scaffolding, tricky TS/build bugs, complex backend/API/logic, deep performance blockers | **Save quota** — invoke ONLY for heavy/tricky tasks that Tier 1/2 struggle with |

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

## 6. Token Efficiency & Context Discipline (Mandatory)
Follow these rules on every turn to cut token usage by 40–60%:
1. **Byte-Cap Command Output:** Never dump raw logs. Always cap shell output (`2>&1 | head -c 4000` or `tail -c 4000`, `git status -s`, `git diff --stat`).
2. **Selective File Reads (Progressive Disclosure):** Never read `node_modules/`, `.next/`, `dist/`, lockfiles, or large generated JSON. Use `rg`/grep to find exact lines and read only the required line range. Never re-read files already in context.
3. **Scoped Task Reading:** Only read your own assigned task file in `tasks/` and your owned directory.
4. **Terse Handoff Reports (<= 5 Lines):** When finishing a `delegate_task`, return ONLY: (a) changed file paths, (b) `typecheck`/`build` pass or exact error line, (c) blocker if any. Never paste code blocks or long explanations.
5. **Preserve Prompt Cache:** Keep delegated task briefs compact and self-contained.
