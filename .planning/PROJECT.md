# Powerful Model Meme Tracker

## What This Is

Powerful Model Meme Tracker is a fast, single-page meme website that shows the latest high-ranked AI model from major labs using an exact image-based meme layout. On each page open, it fetches OpenRouter once using the configured public models endpoint and moves a red "you are here" / "most powerful model" sign onto the matching model image from `popular_models/`.

The v1 experience is intentionally narrow: only the meme picture replica itself, with lightweight hover details for the winning model such as input modalities, output modalities, and pricing. There is no dashboard, no comparison table, and no crawler.

## Core Value

Users instantly see which major-lab AI model is currently the hype king, marked directly on the meme image with a red sign.

## Requirements

### Validated

(None yet - ship to validate)

### Active

- [ ] Fetch the latest model ranking once per page open from `https://openrouter.ai/api/v1/models?sort=intelligence-high-to-low&model_authors=anthropic,openai,x-ai,google,deepseek,moonshotai,z-ai,tencent,xiaomi`.
- [ ] Select the first returned model as the current "most powerful model" for v1.
- [ ] Map model providers to existing `popular_models/` images: `chatgpt.png`, `claude.png`, `deepseek.png`, `gemini.png`, and `grok.png`.
- [ ] Render an exact image-based meme layout using the existing local meme/model assets.
- [ ] Move a red point or red sign to the latest powerful model when it matches a supported model image.
- [ ] Show lightweight hover details on the latest model, prioritizing input modalities, output modalities, and pricing.
- [ ] Keep the page fast and simple, prioritizing speed over rich features.

### Out of Scope

- Benchmark crawler or web crawler - OpenRouter API is the only live source for v1.
- Dashboard, comparison table, filters, or model cards - v1 is only the meme image experience.
- User accounts, saved history, comments, sharing workflow, or admin tools - not needed for the core joke.
- Broad model-provider support beyond the existing popular model images - defer until the core meme works.
- Heavy animation or rich storytelling - speed and directness matter more.

## Context

The project starts as a greenfield static/frontend app in `D:\flynncao\PowerfulModel`. Existing assets are already present:

- `memes/example1.png`
- `memes/example2.png`
- `popular_models/chatgpt.png`
- `popular_models/claude.png`
- `popular_models/deepseek.png`
- `popular_models/gemini.png`
- `popular_models/grok.png`

The OpenRouter endpoint was checked during initialization and currently returns `anthropic/claude-fable-5` first for the configured sort and author filter. That observation is only an example; the app must fetch fresh data when opened.

## Constraints

- **Data source**: Use only the supplied OpenRouter public API endpoint once per page open - avoids crawler complexity and keeps the site fast.
- **Scope**: Single-page tracker only - no dashboard or comparison table in v1.
- **Assets**: Use images inside `popular_models/` for v1 - the red sign only moves to models represented by available images.
- **Performance**: Prioritize speed over rich features - minimal JavaScript, lightweight state, graceful fallback if the API fails.
- **UX**: The meme image is the product - hover details must not distract from or restructure the meme.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Use OpenRouter sorted models endpoint as v1 source of truth | User supplied the exact endpoint and does not want crawling | - Pending |
| Treat first API result as the current winner | Keeps the red sign logic deterministic and fast | - Pending |
| Build only a single-page meme tracker | User explicitly rejected dashboards and comparison tables | - Pending |
| Use existing `popular_models/` images for model targets | Enables exact image-based meme behavior without new asset work | - Pending |
| Show hover-only metadata | Provides useful details without compromising meme simplicity | - Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `$gsd-transition`):
1. Requirements invalidated? Move to Out of Scope with reason
2. Requirements validated? Move to Validated with phase reference
3. New requirements emerged? Add to Active
4. Decisions to log? Add to Key Decisions
5. "What This Is" still accurate? Update if drifted

**After each milestone**:
1. Review all sections
2. Check whether the Core Value is still the right priority
3. Audit Out of Scope items
4. Update Context with current implementation state

---
*Last updated: 2026-07-08 after initialization*
