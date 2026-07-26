---
phase: quick-260726-rpu-arc-redesign
plan: 01
subsystem: frontend
status: complete
tags: [arc-layout, region-views, filters, canvas-export, openrouter]
requirements: [QUICK-ARC-REDESIGN]
dependency-graph:
  requires: []
  provides:
    - "src/config/providers.ts — 10-provider registry with region metadata"
    - "src/config/arcLayout.ts — quadratic Bezier arc math + SVG baseline builder"
    - "Arc view rendering with three-level filters and fallback winner marker"
    - "Arc PNG export wired to download button"
  affects: [src/app.ts, src/styles.css]
tech-stack:
  added: []
  patterns:
    - "Single-source-of-truth arc geometry consumed by DOM (percent), SVG baseline (viewBox 1000), and canvas export (pixel scale)"
    - "Cached ranked models re-derived on tab/chip change without refetching"
key-files:
  created:
    - src/config/providers.ts
    - src/config/arcLayout.ts
    - public/companies/minimax.png
    - public/companies/moonshotai.png
    - public/companies/tecent.png
    - public/companies/xiaomi.png
    - public/companies/z-ai.png
  modified:
    - src/app.ts
    - src/styles.css
    - README.md
    - README.zh.md
decisions:
  - "Winner fallback = first roster provider in registry order; marker hidden only when all chips are off (D-06)"
  - "Classic export helpers kept as exported functions (unreachable from download button) to satisfy noUnusedLocals without deleting classic-path code"
  - "Arc marker font tuned to 30px/22px (desktop/mobile) — 43px classic size overwhelmed the smaller arc nodes"
metrics:
  duration: "9m"
  completed: "2026-07-26T12:13:19Z"
  tasks: 3
  files: 11
---

# Phase quick-260726-rpu Plan 01: Arc Redesign — Region Views, Three-Level Filters Summary

**One-liner:** Curved-arc redesign covering all 10 OpenRouter authors (4 US + 6 CN incl. new minimax) with ?view= region tabs, provider chips over a cached ranking, always-visible red "You're/here*" marker with ranked fallback, and arc PNG export — editor mode's classic meme untouched.

## What Was Built

### Task 1 — Provider registry, CN assets, arc layout module (`70b6123`)
- Copied 5 CN logos from repo-root `companies/` to `public/companies/` so Vite serves them (`tecent.png` filename typo preserved; registry id `tencent` maps around it).
- `src/config/providers.ts`: `Region`/`ProviderId`/`Provider`/`ViewId` types, 10-entry `providers` registry in arc-placement/fallback-priority order, `providersForView()`.
- `src/config/arcLayout.ts`: quadratic Bezier arc (P0=(0.10,0.66), P1=(0.50,0.06), P2=(0.90,0.66)) with `arcPointAt(t)`, `computeArcPositions(count)` (width clamp 0.10–0.22), `buildArcBaselinePath(viewBoxSize)`, and exported control points for the canvas exporter.

### Task 2 — Arc view, tabs, chips, winner fallback, DESIGN.md chrome (`30ff0a4`)
- `renderApp` split: `?editor=1` → `renderClassicEditorApp` (classic markup, arrow layer, editor panel, classic `hydrateWinner` — byte-for-byte behavior preserved); default → `renderArcApp`.
- `?view=all|us|cn` read/validated/synced via `history.replaceState` (mirrors `syncSortQuery`); default `all`.
- Chip state: in-memory `Set<ProviderId>` of disabled providers, all on by default, persists across view switches within the session.
- `buildModelsUrl` now derives `model_authors` from the registry (adds `minimax`, previously missing).
- Fetch keeps AbortController/requestId guards; ranked models cached; tab/chip changes re-render from cache with no network request.
- Winner: first ranked model whose `id.split('/')[0]` is in the active roster (with tooltip); else first roster provider (no tooltip). Marker visible whenever roster non-empty — including during fetch and after fetch errors. Empty roster hides marker + status message.
- Arc rendering: SVG baseline (viewBox 1000) behind absolutely-positioned nodes via `--x/--y/--w` percent technique; winner node scaled 1.28x with raised z-index; shared subtitle attached to winner only; marker reads "You're / here*" and keeps `#ef3b2d`; tooltip repositioned below winner (center-aligned, clamped) with cleanup-function listener pattern.
- Includes the pre-existing working-tree edit (canvas marker text `here` → `here*`), landed with this commit as directed.
- Styles: DESIGN.md monochrome header/segmented tabs (#f2f2f2 active, not filled black)/pill chips (aria-pressed states), 640px responsive additions. Editor CSS and `.meme-canvas` sizing untouched.

### Task 3 — Arc PNG export + README pair (`af37524`)
- `renderArcPngBlob(roster, winnerProviderId)`: white fill, baseline stroked via `quadraticCurveTo` from the same `arcLayout` control points scaled to canvas dimensions, provider images at `ArcPosition` (winner at 1.28x), labels, winner subtitle, red `here*` marker via `drawArcMarker` (reuses `getArcMarkerPosition`).
- Download button rewired; filename `powerful-model-arc-{view}-{sort}.png`. Classic export helpers no longer reachable from the button.
- README.md + README.zh.md updated in the same commit: arc layout, region views/`?view=`, three-level filters, 10-provider table (US/CN), fallback marker semantics, PNG export, editor-mode note. Content-equivalent.

## Verification

- `npx tsc --noEmit` — clean after each task.
- `npm run build` (tsc + vite production build) — clean (final gate D-11).
- `ls public/companies/*.png` — exactly 5 files including `tecent.png`.
- README grep gates (`view` in README.md, `US` in README.zh.md) — pass.
- Runtime browser smoke test not run (Playwright unavailable in this environment); plan's automated gates are build-only and all pass.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] `noUnusedLocals` rejected orphaned classic export helpers**
- **Found during:** Task 3
- **Issue:** After rewiring the download button, `renderMemePngBlob` and `getWinnerModelKeyForExport` became unreferenced; `tsc` fails the build on unused module locals.
- **Fix:** Exported both with doc comments marking them as the retained classic export API, per the plan's "may remain for reference … but must no longer be reachable from the download button".
- **Files modified:** src/app.ts
- **Commit:** af37524

### Minor Adjustments (within plan latitude)

- `renderArcPngBlob` omits the plan-suggested `hasRankedPayload` parameter: export output is identical for ranked and fallback winners (subtitle renders for the winner in both cases, matching the DOM), and an unused parameter would fail `noUnusedParameters`.
- Arc-context marker font-size tuned to 30px (22px mobile) via `.meme-canvas--arc .marker`; the classic 43px marker visually overwhelmed the ~10%-width arc nodes. Classic/editor marker untouched. Allowed under "minor visual tuning" in Task 1/2 notes.

## Known Stubs

None — all filters, marker fallback, and export paths are wired to live data.

## Threat Flags

None — no new network endpoints, auth paths, or trust-boundary changes (same single public OpenRouter GET).

## Commits

| Task | Commit | Description |
| --- | --- | --- |
| 1 | 70b6123 | Provider registry, arc layout module, servable CN assets |
| 2 | 30ff0a4 | Arc view, region tabs, provider chips, fallback marker, DESIGN.md chrome |
| 3 | af37524 | Arc PNG export + synchronized README.md / README.zh.md |

## Self-Check: PASSED

All 11 created/modified files exist on disk; all 3 task commits (70b6123, 30ff0a4, af37524) present in git log.
