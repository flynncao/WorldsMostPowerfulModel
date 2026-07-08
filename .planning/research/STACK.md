# Stack Research

**Domain:** fast static meme tracker with one live API fetch
**Researched:** 2026-07-08
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Vite | current stable at implementation time | Dev server and production build | Fast startup, simple static build, good for a single-page frontend |
| TypeScript | current stable at implementation time | Safer client-side model/API code | Helps keep OpenRouter response parsing and provider mapping explicit |
| Plain CSS or CSS modules | browser-native | Exact image layout, responsive sizing, hover details | Avoids UI framework overhead and keeps the meme replica fast |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| None required for v1 | n/a | Keep bundle small | Use browser `fetch`, CSS, and DOM/React state only |
| React | current stable at implementation time | Optional component layer | Use only if the implementation scaffold already prefers React |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| Browser DevTools | Inspect asset placement and hover state | Required for tuning red sign coordinates |
| Playwright | Optional visual verification | Useful after implementation to confirm image/sign placement across viewport sizes |

## Installation

```bash
# If starting from scratch with Vite + TypeScript
npm create vite@latest . -- --template vanilla-ts
npm install
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Static frontend | Server-rendered app | Only if OpenRouter access needs server-side proxying |
| Plain CSS | Tailwind/UI framework | Only if the project later grows into a dashboard |
| One direct API call | Scheduled backend snapshot | Only if CORS/rate limits make direct browser fetch unreliable |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Web crawler | User explicitly rejected crawler complexity | Supplied OpenRouter API endpoint |
| Heavy dashboard framework | Conflicts with meme-only v1 | Static single-page layout |
| Benchmark aggregation service | Adds maintenance and source disputes | Treat OpenRouter sort order as v1 authority |

## Stack Patterns by Variant

**If the page can call OpenRouter directly:**
- Use a static build deployed to any static host.
- Because the product only needs one public GET request on page open.

**If browser CORS or rate limits block direct use:**
- Add a tiny serverless proxy that forwards only the configured endpoint.
- Because the frontend should not grow into a backend app unless required.

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| Vite current stable | Modern evergreen browsers | Good fit for static deployment |
| TypeScript current stable | Vite current stable | Standard frontend toolchain |

## Sources

- OpenRouter public models endpoint supplied by user - verified reachable on 2026-07-08.
- Local assets in `memes/` and `popular_models/` - verified present on disk.

---
*Stack research for: fast AI model meme tracker*
*Researched: 2026-07-08*
