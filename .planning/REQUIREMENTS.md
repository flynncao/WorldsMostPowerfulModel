# Requirements: Powerful Model Meme Tracker

**Defined:** 2026-07-08
**Core Value:** Users instantly see which major-lab AI model is currently the hype king, marked directly on the meme image with a red sign.

## v1 Requirements

### Meme Experience

- [x] **MEME-01**: User can open a single-page website where the meme image experience is the primary screen.
- [x] **MEME-02**: User can see the existing local meme/model assets rendered without dashboard, table, card-grid, or filter UI.
- [x] **MEME-03**: User can see a red point or red sign over the currently identified supported model target.
- [x] **MEME-04**: User can view the meme layout on desktop and mobile without incoherent overlap between images, sign, and hover details.

### Live Model Data

- [x] **DATA-01**: User opening the page triggers exactly one fetch to `https://openrouter.ai/api/v1/models?sort=intelligence-high-to-low&model_authors=anthropic,openai,x-ai,google,deepseek,moonshotai,z-ai,tencent,xiaomi`.
- [x] **DATA-02**: User sees the first returned OpenRouter model treated as the current "hype king" / "most powerful model" for v1.
- [x] **DATA-03**: User still sees the meme image if the OpenRouter request fails, returns no models, or returns a winner that cannot be mapped to a local image.

### Provider Mapping

- [x] **MAP-01**: User sees OpenRouter `anthropic/*` winners mapped to the `popular_models/claude.png` target.
- [x] **MAP-02**: User sees OpenRouter `openai/*` winners mapped to the `popular_models/chatgpt.png` target.
- [x] **MAP-03**: User sees OpenRouter `google/*` winners mapped to the `popular_models/gemini.png` target.
- [x] **MAP-04**: User sees OpenRouter `x-ai/*` winners mapped to the `popular_models/grok.png` target.
- [x] **MAP-05**: User sees OpenRouter `deepseek/*` winners mapped to the `popular_models/deepseek.png` target.
- [x] **MAP-06**: User sees a graceful unsupported state instead of a misplaced sign when the winner is from `moonshotai`, `z-ai`, `tencent`, `xiaomi`, or another unmapped provider.

### Hover Details

- [x] **HOVER-01**: User hovering or focusing the latest supported model target can see the winner's model name and id.
- [x] **HOVER-02**: User hovering or focusing the latest supported model target can see input modalities and output modalities when OpenRouter provides them.
- [x] **HOVER-03**: User hovering or focusing the latest supported model target can see prompt and completion pricing when OpenRouter provides it.
- [x] **HOVER-04**: User can inspect hover details without the tooltip covering the red sign or breaking the meme composition.

### Performance and Simplicity

- [x] **PERF-01**: User sees the static meme assets render before or independently from live API success.
- [x] **PERF-02**: User does not experience repeated polling, crawler activity, or extra benchmark/network requests in v1.
- [x] **PERF-03**: User receives a page that prioritizes small bundle size and direct rendering over rich features.

## v2 Requirements

### Expanded Coverage

- **COV-01**: User can see additional provider targets after new local model images are added.
- **COV-02**: User can choose between multiple meme templates if more meme assets are prepared.

### History

- **HIST-01**: User can see previous hype kings over time.
- **HIST-02**: User can inspect when the current ranking was last fetched.

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Web crawler | User explicitly said to use the supplied OpenRouter public API and no crawler |
| Dashboard | User explicitly requested only the meme image experience |
| Comparison table | User explicitly rejected comparison-table UX for v1 |
| Benchmark aggregation | Adds debate and maintenance; v1 source of truth is OpenRouter sort order |
| User accounts | No need for the core meme tracker |
| Polling/live refresh loop | User requested fetch once when opened; speed is the priority |
| Rich model cards | Hover details are enough for v1 |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| MEME-01 | Phase 1 | Complete |
| MEME-02 | Phase 1 | Complete |
| MEME-03 | Phase 1 | Complete |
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
| PERF-01 | Phase 1 | Complete |
| PERF-02 | Phase 2 | Complete |
| PERF-03 | Phase 3 | Complete |

**Coverage:**

- v1 requirements: 20 total
- Mapped to phases: 20
- Unmapped: 0

---
*Requirements defined: 2026-07-08*
*Last updated: 2026-07-08 after roadmap creation*
