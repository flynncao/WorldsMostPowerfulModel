# Project Research Summary

**Project:** Powerful Model Meme Tracker
**Domain:** fast static meme tracker with one live API fetch
**Researched:** 2026-07-08
**Confidence:** HIGH

## Executive Summary

This project should be built as a very small static single-page frontend. The product value is not a leaderboard or a dashboard; it is the meme image itself with a live red sign that points to the current top-ranked major-lab model from the supplied OpenRouter endpoint.

The recommended implementation is a minimal Vite/TypeScript or equivalent static frontend, using local image assets and a single browser `fetch` on page open. The main engineering risk is not data complexity; it is visual correctness: the red sign must map the API winner to an available image target and stay correctly positioned across viewport sizes.

## Key Findings

### Recommended Stack

Use a static frontend with TypeScript, browser `fetch`, and plain CSS. Add React only if the implementation scaffold already uses it; do not add a dashboard framework for v1.

**Core technologies:**
- Vite: static dev/build tooling - fast and simple.
- TypeScript: OpenRouter response and provider mapping safety.
- CSS: exact image composition, red sign placement, hover details.

### Expected Features

**Must have (table stakes):**
- Meme image as the first and primary screen.
- One OpenRouter fetch on page open.
- First returned model selected as winner.
- Provider-to-image mapping for existing `popular_models/` assets.
- Red sign placement on supported winner.
- Hover-only metadata for winner.
- Graceful API/unsupported-provider fallback.

**Should have (competitive):**
- Exact image-based composition with no dashboard chrome.
- Fast load and minimal JavaScript.

**Defer (v2+):**
- Historical timeline.
- Extra meme templates.
- Comparison tables or benchmark explainers.

### Architecture Approach

The architecture should separate five tiny concerns: static asset layout, OpenRouter fetch, winner selection, provider mapping, and overlay/tooltip rendering. State can stay minimal: `loading`, `ready`, `unsupported`, and `error`.

**Major components:**
1. OpenRouter client - fetches the supplied URL once.
2. Winner resolver - selects `data[0]` and maps provider ids to local targets.
3. Meme overlay UI - renders local images, red sign, and hover metadata.

### Critical Pitfalls

1. **Unsupported winner** - handle top models whose providers have no local image target.
2. **Coordinate drift** - tie red sign placement to stable image bounds and verify mobile/desktop.
3. **Dashboard creep** - keep details hover-only and avoid comparison UI.
4. **API failure blank page** - render static meme assets even when network fails.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Static Meme Replica
**Rationale:** The meme image is the product and must be visually stable before live data is useful.
**Delivers:** Static page, local asset composition, initial red sign overlay.
**Addresses:** Meme composition and responsive coordinate foundation.
**Avoids:** Coordinate drift.

### Phase 2: OpenRouter Winner Wiring
**Rationale:** Live update is the core behavior after the static target exists.
**Delivers:** API fetch, first-result winner selection, provider mapping, fallbacks.
**Uses:** OpenRouter endpoint and local target keys.
**Implements:** OpenRouter client and winner resolver.

### Phase 3: Hover Details and Verification
**Rationale:** Tooltip metadata and visual checks complete the v1 experience without adding dashboard features.
**Delivers:** Hover details, responsive verification, failure-state checks.
**Implements:** Tooltip and final UX polish.

### Phase Ordering Rationale

- Build the static meme first so visual placement can be tuned.
- Wire live data only after target coordinates exist.
- Add hover metadata last to avoid turning the page into a dashboard.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 2:** Confirm browser access behavior for the OpenRouter public endpoint; add proxy only if direct fetch fails.
- **Phase 3:** Verify responsive placement with screenshots.

Phases with standard patterns:
- **Phase 1:** Standard static image composition and CSS overlay.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Very small static frontend requirement |
| Features | HIGH | User gave explicit scope boundaries |
| Architecture | HIGH | One external API and local assets |
| Pitfalls | HIGH | Risks follow directly from exact visual placement and live API mapping |

**Overall confidence:** HIGH

### Gaps to Address

- Exact red sign coordinates: must be tuned against the final rendered meme layout.
- Unsupported providers: decide fallback copy once implementation sees all likely top providers.
- Exact meme asset choice: implementation should choose between `memes/example1.png` and `memes/example2.png` or compose both if needed.

## Sources

### Primary (HIGH confidence)
- User-supplied OpenRouter endpoint - source of truth for v1 winner.
- Local assets in `memes/` and `popular_models/` - verified present.

### Secondary (MEDIUM confidence)
- Sample OpenRouter response on 2026-07-08 - first result was `anthropic/claude-fable-5`.

---
*Research completed: 2026-07-08*
*Ready for roadmap: yes*
