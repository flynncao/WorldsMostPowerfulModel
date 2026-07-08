# Roadmap: Powerful Model Meme Tracker

**Created:** 2026-07-08
**Mode:** Vertical MVP
**Granularity:** Coarse
**Total v1 requirements:** 20
**Mapped requirements:** 20

## Overview

This roadmap delivers the product as three vertical slices. The ordering keeps the meme image visible first, wires live OpenRouter ranking second, and finishes with hover details plus visual verification.

| Phase | Name | Goal | Requirements |
|-------|------|------|--------------|
| 1 | Static Meme Replica | Complete on 2026-07-08. Rendered the local meme/model assets as a fast single-page experience with an initial red sign overlay foundation. | MEME-01, MEME-02, MEME-03, PERF-01 |
| 2 | OpenRouter Hype King | Complete on 2026-07-09. Fetches the supplied OpenRouter endpoint once, maps the top returned model to a supported provider target, and hides the marker gracefully when unsupported. | DATA-01, DATA-02, DATA-03, MAP-01, MAP-02, MAP-03, MAP-04, MAP-05, MAP-06, PERF-02 |
| 3 | Hover Details and Visual Verification | Complete on 2026-07-09. Adds winner-only hover details and verifies the final meme layout across desktop and mobile. | MEME-04, HOVER-01, HOVER-02, HOVER-03, HOVER-04, PERF-03 |

## Phases

### Phase 1: Static Meme Replica

**Goal:** Render the local meme/model assets as a fast single-page experience with an initial red sign overlay foundation.
**Mode:** mvp
**UI hint:** yes
**Requirements:** MEME-01, MEME-02, MEME-03, PERF-01

**Success Criteria**:

1. Opening the local app shows the meme image experience immediately as the primary screen.
2. The page uses existing assets from `memes/` and `popular_models/` without dashboard, table, model-card, or filter UI.
3. A red point/sign overlay exists and can be positioned against supported model targets.
4. Static meme assets remain visible before any live data succeeds.

**Notes**:

- This phase should establish stable image dimensions and coordinate conventions for later live placement.
- Choose the initial meme asset/layout based on which existing image best supports the model targets.

### Phase 2: OpenRouter Hype King

**Goal:** Fetch the supplied OpenRouter endpoint once, select the first model, map supported providers, and handle unsupported/error states.
**Mode:** mvp
**UI hint:** yes
**Requirements:** DATA-01, DATA-02, DATA-03, MAP-01, MAP-02, MAP-03, MAP-04, MAP-05, MAP-06, PERF-02
**Status:** Complete on 2026-07-09

**Success Criteria**:

1. Page open performs one GET request to the exact supplied OpenRouter URL and does not poll.
2. The first returned model is treated as the v1 "hype king" / "most powerful model".
3. Supported provider ids map correctly: `anthropic` to Claude, `openai` to ChatGPT, `google` to Gemini, `x-ai` to Grok, and `deepseek` to DeepSeek.
4. Unsupported providers or failed requests keep the meme visible and avoid misplaced red sign placement.
5. The implementation makes no crawler or benchmark aggregation requests.

**Notes**:

- If browser CORS blocks the direct request, add only the smallest possible proxy for this one fixed endpoint.
- Preserve the user-supplied endpoint parameters exactly unless the user changes them.

### Phase 3: Hover Details and Visual Verification

**Goal:** Add winner hover details and verify the meme/sign layout across desktop and mobile without dashboard creep.
**Mode:** mvp
**UI hint:** yes
**Requirements:** MEME-04, HOVER-01, HOVER-02, HOVER-03, HOVER-04, PERF-03
**Status:** Complete on 2026-07-09

**Success Criteria**:

1. Hovering or focusing the winning supported model target shows model name and id.
2. Hover details include input modalities, output modalities, and prompt/completion pricing when present.
3. Tooltip placement does not cover the red sign or break the meme composition.
4. Desktop and mobile checks confirm no incoherent overlap in the meme, sign, or hover UI.
5. The final page remains a meme-first single-page tracker with no dashboard or comparison table.

**Notes**:

- Use screenshot-based verification if a dev server is available during implementation.
- Keep hover content short and text-rendered, not HTML-injected from API values.

## Requirement Coverage

| Requirement | Phase | Status |
|-------------|-------|--------|
| MEME-01 | Phase 1 | Pending |
| MEME-02 | Phase 1 | Pending |
| MEME-03 | Phase 1 | Pending |
| MEME-04 | Phase 3 | Complete |
| DATA-01 | Phase 2 | Complete |
| DATA-02 | Phase 2 | Complete |
| DATA-03 | Phase 2 | Complete |
| MAP-01 | Phase 2 | Complete |
| MAP-02 | Phase 2 | Complete |
| MAP-03 | Phase 2 | Complete |
| MAP-04 | Phase 2 | Complete |
| MAP-05 | Phase 2 | Complete |
| MAP-06 | Phase 2 | Complete |
| HOVER-01 | Phase 3 | Complete |
| HOVER-02 | Phase 3 | Complete |
| HOVER-03 | Phase 3 | Complete |
| HOVER-04 | Phase 3 | Complete |
| PERF-01 | Phase 1 | Pending |
| PERF-02 | Phase 2 | Complete |
| PERF-03 | Phase 3 | Complete |

**Coverage:** 20 / 20 v1 requirements mapped

## Risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| Red sign coordinates drift on responsive layouts | Core visual joke fails | Use stable image bounds and verify desktop/mobile |
| OpenRouter returns an unmapped provider | No supported image target | Show graceful unsupported state and avoid fake placement |
| Direct browser fetch is blocked | Live update fails | Add minimal fixed-endpoint proxy only if needed |
| Scope expands into leaderboard/dashboard | Product loses meme focus | Enforce out-of-scope list during planning and review |

---
*Roadmap created: 2026-07-08*
