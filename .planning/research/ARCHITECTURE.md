# Architecture Research

**Domain:** fast static meme tracker with one live API fetch
**Researched:** 2026-07-08
**Confidence:** HIGH

## Standard Architecture

### System Overview

```text
[Browser page]
  -> [Static meme/model assets]
  -> [OpenRouter fetch once on load]
  -> [Winner selection: first returned model]
  -> [Provider mapping]
  -> [Red sign placement + hover details]
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| Asset layout | Render meme/model images with stable dimensions | HTML/CSS with absolute or grid-based positioning |
| OpenRouter client | Fetch and normalize models response | Small TypeScript module around `fetch` |
| Winner resolver | Select first model and map provider to target key | Pure function with predictable fallback |
| Red sign overlay | Position visible indicator on target model | CSS absolute overlay using coordinate config |
| Hover detail surface | Show winner metadata on hover/focus | Lightweight tooltip/popover |

## Recommended Project Structure

```text
src/
├── assets.ts             # Local asset references and provider target config
├── openrouter.ts         # Fetch and response normalization
├── winner.ts             # Winner selection and provider mapping
├── ui.ts or App.tsx      # Single-page rendering
├── styles.css            # Meme layout, red sign, responsive behavior
└── types.ts              # Model metadata types
```

### Structure Rationale

- **`openrouter.ts`:** isolates live API behavior so it can be tested or replaced if CORS requires a proxy.
- **`winner.ts`:** keeps the business rule obvious: first API result wins, then map to a known image target.
- **`styles.css`:** sign coordinates and image composition are the hardest part; keep them close and inspectable.

## Architectural Patterns

### Pattern 1: Fetch Once, Render Many

**What:** Fetch the OpenRouter endpoint once when the page opens, store the result in memory, and drive all UI from that result.
**When to use:** v1 always.
**Trade-offs:** Simple and fast; no live polling.

### Pattern 2: Provider Target Map

**What:** Convert model ids like `anthropic/claude-fable-5` into target keys like `claude`.
**When to use:** Before placing the red sign.
**Trade-offs:** Requires manual maintenance when new provider images are added, but avoids fuzzy image matching.

### Pattern 3: Coordinate Config

**What:** Store red sign positions per target image/layout variant.
**When to use:** Exact meme layout with local assets.
**Trade-offs:** Needs visual tuning, but keeps placement deterministic and fast.

## Data Flow

### Request Flow

```text
Page load
  -> fetch OpenRouter URL
  -> parse `data`
  -> choose `data[0]`
  -> map provider to target image key
  -> render red sign if supported
  -> expose tooltip metadata from same model object
```

### State Management

```text
loading | ready | unsupported | error
  -> single render pass updates sign and hover details
```

### Key Data Flows

1. **Winner flow:** API response to selected model to provider target.
2. **Overlay flow:** provider target to coordinate config to red sign CSS.
3. **Metadata flow:** selected model to hover tooltip.

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0-1k users | Static site with direct OpenRouter fetch |
| 1k-100k users | Consider edge cache/proxy if API limits or CORS become a problem |
| 100k+ users | Serve a cached snapshot and refresh server-side |

### Scaling Priorities

1. **First bottleneck:** external API reliability - add fallback/cached copy if needed.
2. **Second bottleneck:** image payload - compress assets and preload only required files.

## Anti-Patterns

### Anti-Pattern 1: Building a Leaderboard App

**What people do:** Add tables, filters, benchmark charts, and model cards.
**Why it's wrong:** It violates v1's meme-only requirement.
**Do this instead:** Keep details on hover and make the meme primary.

### Anti-Pattern 2: Inferring Winner From Local Names

**What people do:** Hard-code a current winner like Claude.
**Why it's wrong:** The point is to update when the user opens the site.
**Do this instead:** Always fetch once and use the first API result.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| OpenRouter models API | Public GET request on page open | Use exact supplied URL; no crawler |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| API client to winner resolver | normalized model list | Keep resolver pure |
| winner resolver to UI | target key plus model metadata | UI should handle unsupported target |
| UI to CSS | target class/data attribute | Avoid recalculating layout in JS |

## Sources

- OpenRouter endpoint response sampled on 2026-07-08.
- Local asset directories inspected on disk.

---
*Architecture research for: fast AI model meme tracker*
*Researched: 2026-07-08*
