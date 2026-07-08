# Phase 1: Static Meme Replica - Research

**Researched:** 2026-07-08  
**Domain:** Static frontend meme composition and responsive overlay positioning [VERIFIED: project docs]  
**Confidence:** MEDIUM

## Summary

Phase 1 should be implemented as a very small Vite + TypeScript vanilla frontend that renders the meme immediately from local assets and treats the red marker as a purely local overlay with no live-data dependency. That matches the project constraint that the meme itself is the product and that static assets must render before any future API success path. [VERIFIED: project docs] [CITED: https://vite.dev/guide/] [CITED: https://vite.dev/guide/assets]

The main planning risk is coordinate drift, not framework complexity. The safest approach is to choose `memes/example1.png` as the Phase 1 base canvas because it visibly contains all five supported providers that Phase 2 maps to `popular_models/` assets, then express every overlay anchor as percentages of that canvas instead of viewport pixels. [VERIFIED: codebase inspection] [VERIFIED: project docs] [CITED: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/aspect-ratio]

**Primary recommendation:** Use a vanilla Vite + TypeScript page, adopt `example1.png` as the only Phase 1 canvas, keep assets static-first, and store red-sign anchors in normalized percentage coordinates. [VERIFIED: codebase inspection] [CITED: https://vite.dev/guide/assets]

## Project Constraints (from AGENTS.md)

- Start any later file-changing implementation work through a GSD workflow entry point; do not make direct repo edits outside a GSD workflow unless the user explicitly bypasses it. [VERIFIED: project docs]
- Preserve the single-page meme scope; no dashboard, comparison table, crawler, or rich feature creep in v1. [VERIFIED: project docs]
- Use only the supplied OpenRouter public endpoint once per page open in later phases; Phase 1 should not invent alternate data sources. [VERIFIED: project docs]
- Use the existing local assets and keep the meme image as the primary screen. [VERIFIED: project docs]
- Prioritize speed, minimal JavaScript, lightweight state, and graceful fallback behavior. [VERIFIED: project docs]

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| MEME-01 | Single-page website where the meme image is the primary screen. [VERIFIED: project docs] | Use a vanilla static frontend with one top-level meme canvas component and no routed subpages. [CITED: https://vite.dev/guide/] |
| MEME-02 | Existing local meme/model assets render without dashboard, table, card-grid, or filter UI. [VERIFIED: project docs] | Use imported or `public/` static assets only, with `example1.png` as the base canvas and no extra chrome. [VERIFIED: codebase inspection] [CITED: https://vite.dev/guide/assets] |
| MEME-03 | A red point or red sign overlay exists over a supported target. [VERIFIED: project docs] | Store a fixed local marker and percentage anchor map so the overlay can be positioned before API wiring exists. [CITED: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/aspect-ratio] |
| PERF-01 | Static meme assets render before or independently from live API success. [VERIFIED: project docs] | Phase 1 should contain no live fetch path at all; render assets directly in initial HTML/CSS/TS and keep runtime logic local. [VERIFIED: project docs] [CITED: https://vite.dev/guide/build] |
</phase_requirements>

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Meme canvas rendering | Browser / Client [VERIFIED: project docs] | CDN / Static [VERIFIED: project docs] | The browser composes the layout, while the host serves immutable image assets. [CITED: https://vite.dev/guide/static-deploy] |
| Local asset delivery | CDN / Static [VERIFIED: project docs] | Browser / Client [VERIFIED: project docs] | Images should arrive as static files with no runtime transformation requirement. [CITED: https://vite.dev/guide/assets] |
| Red sign overlay positioning | Browser / Client [VERIFIED: project docs] | — | Overlay coordinates depend on rendered canvas dimensions and responsive CSS. [CITED: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/aspect-ratio] |
| Phase 1 build output | CDN / Static [VERIFIED: project docs] | — | The deploy target is a static site, not an app server. [VERIFIED: project docs] [CITED: https://vite.dev/guide/static-deploy] |

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `vite` [CITED: https://vite.dev/guide/] | `8.1.3` published 2026-07-02 [ASSUMED] | Dev server and production static build. [CITED: https://vite.dev/guide/] | Vite is the project’s own recommended scaffold and its asset pipeline fits a tiny static page well. [VERIFIED: project docs] [CITED: https://vite.dev/guide/assets] |
| `typescript` [VERIFIED: npm registry] | `6.0.3` published 2026-04-16 [VERIFIED: npm registry] | Typed layout config and later provider mapping. [VERIFIED: npm registry] | TypeScript keeps coordinate config and future OpenRouter parsing explicit without adding runtime weight. [VERIFIED: project docs] |
| Plain CSS [VERIFIED: project docs] | Browser-native [VERIFIED: project docs] | Exact responsive composition and overlay placement. [VERIFIED: project docs] | Phase 1 needs deterministic layout more than component abstraction. [VERIFIED: project docs] [CITED: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/aspect-ratio] |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Browser `<img>` + intrinsic dimensions [VERIFIED: project docs] | Browser-native [VERIFIED: project docs] | Immediate paint of local assets. [VERIFIED: project docs] | Use in Phase 1 instead of canvas rendering or DOM-generated images. [CITED: https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images] |
| `@playwright/test` [CITED: https://playwright.dev/docs/test-snapshots] | `1.61.1` published 2026-06-23 [ASSUMED] | Responsive visual regression checks. [CITED: https://playwright.dev/docs/test-snapshots] | Defer install to Phase 3 when screenshot verification becomes part of the deliverable. [VERIFIED: project docs] |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Vite + vanilla TS [VERIFIED: project docs] | Plain HTML/CSS/JS with no build step [ASSUMED] | Smaller setup today, but weaker asset-path discipline and less room for typed layout config in later phases. [CITED: https://vite.dev/guide/assets] |
| Plain CSS [VERIFIED: project docs] | React + CSS modules [VERIFIED: project docs] | React is acceptable only if a scaffold already prefers it, but it is unnecessary for the narrow Phase 1 surface. [VERIFIED: project docs] |
| Percentage anchor config [VERIFIED: codebase inspection] | Pixel literals tied to one viewport [ASSUMED] | Pixel literals are faster to sketch but fail once the meme scales on mobile. [CITED: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/aspect-ratio] |

**Installation:**
```bash
npm install -D vite typescript
```

`vite` is currently flagged suspicious by the package-legitimacy seam because the latest publish is recent, so the planner should add a `checkpoint:human-verify` step before installation even though the package is well-known and documented officially. [CITED: https://vite.dev/guide/]

## Package Legitimacy Audit

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| `vite` [CITED: https://vite.dev/guide/] | npm [ASSUMED] | Created 2020-04-21; latest version published 2026-07-02 [ASSUMED] | 147,358,064 weekly [ASSUMED] | `github.com/vitejs/vite` [CITED: https://vite.dev/guide/] | `SUS` [VERIFIED: package-legitimacy check] | Flagged; planner must add `checkpoint:human-verify` before install. [VERIFIED: package-legitimacy check] |
| `typescript` [VERIFIED: npm registry] | npm [VERIFIED: npm registry] | Created 2012-10-01; latest version published 2026-04-16 [VERIFIED: npm registry] | 211,510,203 weekly [VERIFIED: npm registry] | `github.com/microsoft/TypeScript` [VERIFIED: npm registry] | `OK` [VERIFIED: package-legitimacy check] | Approved. [VERIFIED: package-legitimacy check] |

**Packages removed due to `SLOP` verdict:** none [VERIFIED: package-legitimacy check]  
**Packages flagged as suspicious `SUS`:** `vite` [VERIFIED: package-legitimacy check]

## Architecture Patterns

### System Architecture Diagram

```text
Local static host
    |
    v
index.html
    |
    v
src/main.ts ------------------------------+
    |                                     |
    v                                     v
layout config (canvas + anchors)      asset references
    |                                     |
    +-------------------> meme canvas wrapper <-------------------+
                              |                                   |
                              v                                   v
                        base meme image                     red sign overlay
                              |
                              v
                    responsive browser layout
```

The Phase 1 path has no network branch and no live winner resolution branch; those are Phase 2 concerns. [VERIFIED: project docs]

### Recommended Project Structure

```text
public/
├── memes/
│   └── example1.png        # Phase 1 base canvas
└── popular-models/
    ├── chatgpt.png         # future Phase 2/3 reference assets
    ├── claude.png
    ├── deepseek.png
    ├── gemini.png
    └── grok.png

src/
├── main.ts                 # bootstraps the page
├── app.ts                  # renders the meme shell
├── styles.css              # canvas sizing and overlay styles
├── config/
│   ├── canvas.ts           # intrinsic canvas metadata
│   └── anchors.ts          # normalized red-sign coordinates
└── assets/
    └── red-sign.svg        # small local marker asset
```

Keep the root `memes/` and `popular_models/` directories as source-of-truth inputs during implementation, but serve Phase 1 runtime assets from the app’s static asset path so deployment paths stay deterministic. [VERIFIED: codebase inspection] [CITED: https://vite.dev/guide/assets]

### Pattern 1: Normalized Anchor Map

**What:** Store every marker position as percentages of the intrinsic meme canvas instead of pixels. [CITED: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/aspect-ratio]  
**When to use:** Always for Phase 1 red-sign placement. [VERIFIED: project docs]  
**Example:**
```typescript
export const canvas = {
  // Source: public asset path pattern from https://vite.dev/guide/assets
  src: '/memes/example1.png',
  width: 633,
  height: 634,
}

export const anchors = {
  openai: { xPct: 0.50, yPct: 0.08 },
  grok: { xPct: 0.11, yPct: 0.39 },
  deepseek: { xPct: 0.80, yPct: 0.40 },
  claude: { xPct: 0.67, yPct: 0.79 },
  gemini: { xPct: 0.32, yPct: 0.80 },
} as const
```

### Pattern 2: Aspect-Ratio Canvas Wrapper

**What:** Size one wrapper from the meme’s intrinsic width and height, then absolutely place every overlay inside that box. [VERIFIED: codebase inspection] [CITED: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/aspect-ratio]  
**When to use:** For the only primary screen in Phase 1. [VERIFIED: project docs]  
**Example:**
```css
/* Source: aspect-ratio guidance from https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/aspect-ratio */
.meme-canvas {
  position: relative;
  width: min(92vw, 640px);
  aspect-ratio: 633 / 634;
}

.meme-canvas > img,
.meme-canvas > .marker {
  position: absolute;
}

.meme-canvas > img.base {
  inset: 0;
  width: 100%;
  height: 100%;
}
```

### Anti-Patterns to Avoid

- **Using `example2.png` as the Phase 1 base:** it only shows four visible provider targets, while `example1.png` visually covers OpenAI, Grok, DeepSeek, Anthropic, and Gemini. [VERIFIED: codebase inspection]
- **Viewport-pixel placement:** coordinates tied to `vw`, `vh`, or one desktop width will drift on mobile. [CITED: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/aspect-ratio]
- **Canvas redraw or DOM-measurement loops:** Phase 1 does not need runtime geometry calculations; CSS layout is sufficient. [ASSUMED]
- **Embedding hover panels in Phase 1:** hover details belong to Phase 3 and will distract from the meme-first deliverable if introduced now. [VERIFIED: project docs]

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Static asset path rewriting [VERIFIED: project docs] | Custom path munging for dev vs build [ASSUMED] | Vite asset handling [CITED: https://vite.dev/guide/assets] | Vite already rewrites referenced assets for production output. [CITED: https://vite.dev/guide/assets] |
| Responsive geometry [VERIFIED: project docs] | JS resize listeners that recalculate every marker position [ASSUMED] | CSS `aspect-ratio` + percentage anchors [CITED: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/aspect-ratio] | Fewer moving parts and better first-paint behavior. [VERIFIED: project docs] |
| Visual diff verification [VERIFIED: project docs] | Homegrown screenshot comparison [ASSUMED] | Playwright screenshot assertions in Phase 3 [CITED: https://playwright.dev/docs/test-snapshots] | The framework already waits for visual stability and supports tolerances. [CITED: https://playwright.dev/docs/test-snapshots] |

**Key insight:** The engineering difficulty here is layout discipline, not runtime logic, so Phase 1 should lean on browser-native layout and a standard static build tool instead of inventing rendering infrastructure. [VERIFIED: project docs]

## Common Pitfalls

### Pitfall 1: Choosing the wrong meme template

**What goes wrong:** Phase 2 later needs to map five supported providers, but the chosen base meme does not visibly include all of them. [VERIFIED: project docs]  
**Why it happens:** The repo contains two meme examples with different provider coverage. [VERIFIED: codebase inspection]  
**How to avoid:** Lock `example1.png` as the only Phase 1 canvas. [VERIFIED: codebase inspection]  
**Warning signs:** The layout spec cannot assign a plausible target for DeepSeek or Anthropic. [VERIFIED: codebase inspection]

### Pitfall 2: Marker drift on small screens

**What goes wrong:** The red sign no longer points at the intended provider logo after the meme scales down. [VERIFIED: project docs]  
**Why it happens:** Coordinates are stored in fixed pixels or attached to viewport size instead of intrinsic canvas size. [CITED: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/aspect-ratio]  
**How to avoid:** Use one aspect-ratio wrapper and store anchors as percentages of the intrinsic meme size. [CITED: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/aspect-ratio]  
**Warning signs:** Desktop placement looks correct but mobile placement misses the target by a visible margin. [ASSUMED]

### Pitfall 3: Broken asset paths after build

**What goes wrong:** Images load in development but 404 in the production build. [ASSUMED]  
**Why it happens:** Static assets are referenced with ad hoc relative paths outside the bundler’s known asset flow. [CITED: https://vite.dev/guide/assets]  
**How to avoid:** Import assets through Vite or serve them from the app’s static asset directory. [CITED: https://vite.dev/guide/assets]  
**Warning signs:** The build works locally, but deployed paths point to missing files or unhashed root paths. [ASSUMED]

## Code Examples

Verified patterns from official sources:

### Import a static image through Vite

```typescript
// Source: https://vite.dev/guide/assets
import markerUrl from './assets/red-sign.svg'
```

### Visual screenshot assertion for later responsive verification

```typescript
// Source: https://playwright.dev/docs/test-snapshots
await expect(page).toHaveScreenshot()
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Pixel-locked absolute overlays [ASSUMED] | Aspect-ratio container plus percentage anchors [CITED: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/aspect-ratio] | CSS `aspect-ratio` is broadly available in modern browsers. [CITED: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/aspect-ratio] | The same overlay config scales across desktop and mobile more reliably. [CITED: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/aspect-ratio] |
| Manual asset copying rules in build scripts [ASSUMED] | Bundler-managed static asset graph [CITED: https://vite.dev/guide/assets] | Current Vite asset handling. [CITED: https://vite.dev/guide/assets] | Fewer deployment-path bugs. [CITED: https://vite.dev/guide/assets] |
| Manual visual QA only [ASSUMED] | Screenshot assertions with stability waits [CITED: https://playwright.dev/docs/test-snapshots] | Available in Playwright test runner. [CITED: https://playwright.dev/docs/test-snapshots] | Better regression detection when Phase 3 adds formal verification. [CITED: https://playwright.dev/docs/test-snapshots] |

**Deprecated/outdated:**
- Using `example2.png` for the main five-provider tracker is outdated for this project because it does not cover the full supported provider set defined in Phase 2 requirements. [VERIFIED: codebase inspection] [VERIFIED: project docs]

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `vite@8.1.3` is still the right install target despite the seam flagging it `SUS` due to recent publication. [ASSUMED] | Standard Stack | Planner may need to pin an earlier patch or add a manual verification step before install. |
| A2 | A pure CSS overlay will be enough without any runtime measurement helper. [ASSUMED] | Architecture Patterns | If the chosen marker art has unexpected dimensions, implementation may need one small offset tweak per target. |
| A3 | Broken production paths are the main asset-build failure mode in this phase. [ASSUMED] | Common Pitfalls | The planner might underweight another build-specific issue if a scaffold introduces custom config. |

## Open Questions (RESOLVED)

1. **Should the initial marker be a dot or a sign?**
   - Resolution: Use a tiny local SVG sign or badge with text-free styling in Phase 1. [RESOLVED]
   - Reason: It satisfies MEME-03 while matching the later product direction more closely than a plain dot, without adding Phase 3 tooltip or text behavior early. [VERIFIED: project docs] [ASSUMED]

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js [VERIFIED: local environment] | Vite/TypeScript runtime tooling [VERIFIED: project docs] | ✓ [VERIFIED: local environment] | `v22.15.1` [VERIFIED: local environment] | — |
| npm [VERIFIED: local environment] | Package installation and scripts [VERIFIED: project docs] | ✓ [VERIFIED: local environment] | `10.9.2` [VERIFIED: local environment] | — |
| git [VERIFIED: local environment] | Repo workflow and future GSD commits [VERIFIED: project docs] | ✓ [VERIFIED: local environment] | `2.46.1.windows.1` [VERIFIED: local environment] | — |

**Missing dependencies with no fallback:** none detected for Phase 1 research scope. [VERIFIED: local environment]  
**Missing dependencies with fallback:** none detected for Phase 1 research scope. [VERIFIED: local environment]

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | None detected yet. [VERIFIED: codebase inspection] |
| Config file | none [VERIFIED: codebase inspection] |
| Quick run command | none until scaffold exists; planner should create `npm run build`. [ASSUMED] |
| Full suite command | none until scaffold exists. [VERIFIED: codebase inspection] |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| MEME-01 | Primary screen is a single meme page. [VERIFIED: project docs] | smoke/manual | `npm run build` after scaffold exists. [ASSUMED] | ❌ Wave 0 |
| MEME-02 | Local assets render with no dashboard chrome. [VERIFIED: project docs] | visual/manual | none in repo yet. [VERIFIED: codebase inspection] | ❌ Wave 0 |
| MEME-03 | Red marker overlay is visible on a supported target. [VERIFIED: project docs] | visual/manual | none in repo yet. [VERIFIED: codebase inspection] | ❌ Wave 0 |
| PERF-01 | Static assets paint independently of live data. [VERIFIED: project docs] | smoke/manual | `npm run build` plus browser verification after scaffold exists. [ASSUMED] | ❌ Wave 0 |

### Sampling Rate

- **Per task commit:** `npm run build` once scaffold exists. [ASSUMED]
- **Per wave merge:** browser visual check at one desktop and one narrow-mobile width. [ASSUMED]
- **Phase gate:** static page builds successfully and marker placement is manually verified before Phase 2 starts. [VERIFIED: project docs]

### Wave 0 Gaps

- [ ] `package.json` — Vite scaffold and scripts are missing. [VERIFIED: codebase inspection]
- [ ] `tsconfig.json` — TypeScript compiler settings are missing. [VERIFIED: codebase inspection]
- [ ] `src/main.ts` and `src/styles.css` — no frontend entrypoint exists yet. [VERIFIED: codebase inspection]
- [ ] Build script: `npm run build` — must be created before Nyquist validation can run a repeatable automated gate. [ASSUMED]

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no [VERIFIED: project docs] | none in Phase 1. [VERIFIED: project docs] |
| V3 Session Management | no [VERIFIED: project docs] | none in Phase 1. [VERIFIED: project docs] |
| V4 Access Control | no [VERIFIED: project docs] | none in Phase 1. [VERIFIED: project docs] |
| V5 Input Validation | yes [ASSUMED] | Keep future dynamic strings out of `innerHTML`; render text safely in later phases. [ASSUMED] |
| V6 Cryptography | no [VERIFIED: project docs] | none in Phase 1. [VERIFIED: project docs] |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Supply-chain risk from frontend dependencies [VERIFIED: package-legitimacy check] | Tampering | Apply the package-legitimacy gate and add a human checkpoint for `vite`. [VERIFIED: package-legitimacy check] |
| Future API text rendered unsafely into tooltip UI [ASSUMED] | Tampering | Use text rendering only and avoid HTML injection when Phase 3 adds hover details. [VERIFIED: project docs] |
| Asset path manipulation through custom build logic [ASSUMED] | Tampering | Use Vite’s documented asset pipeline instead of custom path rewriting. [CITED: https://vite.dev/guide/assets] |

## Phase Boundaries

### Explicitly In Scope for Phase 1

- Static scaffold, static asset rendering, and the initial red-marker foundation. [VERIFIED: project docs]
- Choosing the base meme template and defining normalized overlay coordinates. [VERIFIED: codebase inspection]
- Ensuring the static page paints without any dependency on network success. [VERIFIED: project docs]

### Explicitly Deferred to Phase 2

- The OpenRouter fetch path, winner selection, provider mapping, unsupported-provider handling, and any proxy decision. [VERIFIED: project docs]
- Any runtime logic that moves the marker based on live provider data. [VERIFIED: project docs]

### Explicitly Deferred to Phase 3

- Hover/focus metadata, tooltip placement, desktop/mobile overlap verification as a deliverable, and any Playwright-based screenshot automation. [VERIFIED: project docs]
- Any textual “you are here” treatment that risks becoming a UI feature rather than a simple marker. [ASSUMED]

## Sources

### Primary (HIGH confidence)

- Local project docs (`AGENTS.md`, `.planning/PROJECT.md`, `.planning/REQUIREMENTS.md`, `.planning/ROADMAP.md`, `.planning/research/SUMMARY.md`) - scope, constraints, phase boundaries, and requirements. [VERIFIED: project docs]
- Local asset inspection (`memes/example1.png`, `memes/example2.png`, `popular_models/*.png`) - provider coverage and intrinsic dimensions. [VERIFIED: codebase inspection]
- TypeScript npm metadata and legitimacy check - current version `6.0.3`, publish date `2026-04-16`, verdict `OK`. [VERIFIED: npm registry]

### Secondary (MEDIUM confidence)

- Vite docs: https://vite.dev/guide/ - minimal frontend scaffold guidance. [CITED: https://vite.dev/guide/]
- Vite docs: https://vite.dev/guide/assets - static asset handling and production path behavior. [CITED: https://vite.dev/guide/assets]
- TypeScript docs: https://www.typescriptlang.org/docs/handbook/modules/guides/choosing-compiler-options.html - bundler-oriented compiler guidance. [CITED: https://www.typescriptlang.org/docs/handbook/modules/guides/choosing-compiler-options.html]
- TypeScript docs: https://www.typescriptlang.org/tsconfig/moduleResolution.html - `moduleResolution` behavior. [CITED: https://www.typescriptlang.org/tsconfig/moduleResolution.html]
- Playwright docs: https://playwright.dev/docs/test-snapshots - screenshot assertion behavior. [CITED: https://playwright.dev/docs/test-snapshots]

### Tertiary (LOW confidence)

- MDN `aspect-ratio`: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/aspect-ratio - responsive box guidance. [CITED: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/aspect-ratio]
- MDN responsive images: https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images - browser-native image behavior. [CITED: https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images]

## Metadata

**Confidence breakdown:**
- Standard stack: MEDIUM - TypeScript is fully verified, but `vite` is currently flagged `SUS` by the legitimacy seam because its latest publish is recent. [VERIFIED: package-legitimacy check]
- Architecture: HIGH - the phase is static-only and the main risks are visible from local assets and requirements. [VERIFIED: project docs] [VERIFIED: codebase inspection]
- Pitfalls: HIGH - the biggest failure modes are directly tied to the two meme templates and responsive overlay math. [VERIFIED: codebase inspection]

**Research date:** 2026-07-08  
**Valid until:** 2026-08-07 for project-scope findings; 2026-07-15 for package-version and legitimacy findings. [ASSUMED]
