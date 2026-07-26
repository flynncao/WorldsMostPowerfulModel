---
phase: quick-260726-rpu-arc-redesign
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - public/companies/minimax.png
  - public/companies/moonshotai.png
  - public/companies/tecent.png
  - public/companies/xiaomi.png
  - public/companies/z-ai.png
  - src/config/providers.ts
  - src/config/arcLayout.ts
  - src/app.ts
  - src/styles.css
  - README.md
  - README.zh.md
autonomous: true
requirements: [QUICK-ARC-REDESIGN]

must_haves:
  truths:
    - "Default page load shows a curved arc with all 10 providers (4 US + 6 CN) and a red You're/here* marker on the ranked winner"
    - "Tabs All models / US models / Chinese models filter the arc and sync to ?view=all|us|cn (default all)"
    - "Provider chips toggle individual providers within the active view without refetching OpenRouter"
    - "Ranking metric select (existing 10 sortOptions) refetches and re-ranks; syncs to ?sort="
    - "Marker is never hidden while the active roster has at least 1 provider: winner = first ranked match in roster, else first roster provider (fallback, no tooltip)"
    - "?editor=1 still renders the classic 5-model meme with arrows and a fully working editor panel"
    - "Download image button exports a PNG of the current arc view (baseline, visible models, marker on winner)"
    - "npm run build (tsc && vite build) passes"
  artifacts:
    - "src/config/providers.ts — provider registry with region metadata"
    - "src/config/arcLayout.ts — arc position math + SVG baseline path builder"
    - "public/companies/{minimax,moonshotai,tecent,xiaomi,z-ai}.png — servable CN provider art"
    - "src/app.ts — arc view rendering, three-level filters, winner fallback, arc PNG export"
    - "src/styles.css — DESIGN.md-styled header/tabs/chips + arc node styles"
    - "README.md + README.zh.md — updated together documenting views/filters"
  key_links:
    - "providers.ts id field MUST equal OpenRouter author slug (winner match is latestModel.id.split('/')[0] === provider.id)"
    - "Registry id 'tencent' maps to asset /companies/tecent.png (filename typo exists on disk — preserve it)"
    - "arcLayout.ts unit coordinates are consumed by BOTH DOM rendering (percent positioning) and canvas export (multiplied by canvas.width/height) — single source of truth"
    - "editorMode branch in renderApp keeps using modelOrder/defaultModelLayout/modelAnchors classic path untouched"
---

<objective>
Arc redesign of the Powerful Model Meme Tracker on branch `feat/arc-redesign`: replace the fixed 5-model meme grid (default mode only) with a dynamically computed curved arc of provider logos, add Chinese/US region separation via three views, a three-level filter system (region tabs → provider chips → ranking metric), and an always-visible red "You're / here*" marker with ranked-fallback winner selection. Editor mode (`?editor=1`) keeps the classic meme unchanged.

Purpose: the current page only ever marks 5 hardcoded models and hides the marker entirely when the OpenRouter winner is an unmapped author (e.g. moonshotai) — the core meme breaks. The redesign covers all 10 tracked authors and guarantees the marker always lands somewhere.

Output: provider registry module, arc layout module, servable CN company art, refactored src/app.ts (views/filters/arc/marker/export), DESIGN.md-styled page chrome, synchronized README.md + README.zh.md.

Locked decisions (from orchestrator context, cited as D-NN in tasks):
- D-01: work on existing branch `feat/arc-redesign` — do not create another branch
- D-02: provider registry module with id/label/region/assetPath/alt; US = openai, anthropic, google, x-ai (popular_models art); CN = deepseek (popular_models art), moonshotai, z-ai, tencent (tecent.png), xiaomi, minimax (companies art)
- D-03: three views as level-1 filter: tabs All/US/Chinese synced to ?view=all|us|cn, default all
- D-04: three-level filter: L1 region tabs, L2 provider chips (all on by default), L3 ranking metric select (existing sortOptions, refetch on change)
- D-05: arc layout replaces fixed meme grid in default mode — positions computed from index/count so any subset lays out cleanly; SVG curved baseline behind nodes; winner emphasized
- D-06: winner = first ranked model whose author is in active roster; else fall back to first roster provider; marker never hidden when roster has >= 1 provider; tooltip only when ranked data exists
- D-07: page chrome (header, tabs, chips, sort panel, tooltip) per DESIGN.md monochrome tokens; marker stays red #ef3b2d; arc canvas itself exempt from DESIGN.md
- D-08: keep ?editor=1 classic meme + editor panel working unchanged
- D-09: canvas PNG export renders the new arc view
- D-10: update README.md and README.zh.md together
- D-11: verification gate: npx tsc --noEmit / npm run build must pass
</objective>

<execution_context>
@$HOME/.claude/gsd-core/workflows/execute-plan.md
@$HOME/.claude/gsd-core/templates/summary.md
</execution_context>

<context>
@AGENTS.md
@DESIGN.md
@src/app.ts
@src/config/anchors.ts
@src/config/arrowPaths.ts
@src/config/canvas.ts
@src/config/model-layout.json
@src/styles.css
@src/main.ts
@index.html

Working-tree note: `src/app.ts` already carries one uncommitted line on this branch (canvas marker text changed from a plain second line to the asterisked variant). Keep that change; it lands with the first commit that touches app.ts. Do not discard it.
</context>

<tasks>

<task type="auto">
  <name>Task 1: Provider registry, servable CN assets, arc layout module</name>
  <files>public/companies/minimax.png, public/companies/moonshotai.png, public/companies/tecent.png, public/companies/xiaomi.png, public/companies/z-ai.png, src/config/providers.ts, src/config/arcLayout.ts</files>
  <action>
    Implements D-02 and the geometry half of D-05.

    1. Copy the five needed CN art files from repo-root `companies/` to `public/companies/` so Vite serves them: minimax.png, moonshotai.png, tecent.png, xiaomi.png, z-ai.png. Preserve the `tecent.png` filename typo exactly — do NOT rename it (the registry maps around it). Leave repo-root `companies/` untouched.

    2. Create `src/config/providers.ts` (per D-02):
       - Export type `Region` = union of the two region string literals 'us' and 'cn'.
       - Export type `ProviderId` = union of the 10 OpenRouter author slugs: openai, anthropic, google, x-ai, deepseek, moonshotai, z-ai, tencent, xiaomi, minimax.
       - Export type `Provider` with fields id (ProviderId), label (string), region (Region), assetPath (string), alt (string).
       - Export const `providers: readonly Provider[]` in this exact order (order defines both arc placement order and D-06 fallback priority): openai ("ChatGPT", us, /popular_models/chatgpt.png), anthropic ("Claude", us, /popular_models/claude.png), google ("Gemini", us, /popular_models/gemini.png), x-ai ("Grok", us, /popular_models/grok.png), deepseek ("DeepSeek", cn, /popular_models/deepseek.png), moonshotai ("Moonshot AI", cn, /companies/moonshotai.png), z-ai ("Z.ai", cn, /companies/z-ai.png), tencent ("Tencent", cn, /companies/tecent.png), xiaomi ("Xiaomi", cn, /companies/xiaomi.png), minimax ("MiniMax", cn, /companies/minimax.png). Alt text pattern: label + " logo".
       - Export type `ViewId` = union of 'all', 'us', 'cn'.
       - Export function `providersForView(view: ViewId): Provider[]` returning the registry filtered by region ('all' returns everything, registry order preserved).

    3. Create `src/config/arcLayout.ts` (per D-05):
       - Export type `ArcPosition` with unit-space fields x, y, width (all numbers in 0..1, same convention as the existing ModelLayout).
       - Define the arc as a single quadratic Bezier in unit space with control points P0 = (0.10, 0.66), P1 = (0.50, 0.06), P2 = (0.90, 0.66). Evaluating B(t) = (1-t)^2*P0 + 2(1-t)t*P1 + t^2*P2 yields x(t) = 0.10 + 0.80t exactly and an apex of y = 0.36 at t = 0.5, so nodes computed from it sit exactly on the drawn baseline.
       - Export function `computeArcPositions(count: number): ArcPosition[]` — for i in 0..count-1, t = (count === 1) ? 0.5 : i/(count-1); x and y from B(t); width = clamp(0.9/count, 0.10, 0.22). Return [] for count <= 0.
       - Export function `buildArcBaselinePath(viewBoxSize: number): string` — returns an SVG path string "M ... Q ... ..." using P0/P1/P2 scaled by viewBoxSize (matches the existing arrow-layer viewBox convention of 1000).
       - Export the three control points (or a helper `arcPointAt(t)`) so the canvas exporter in Task 3 can stroke the identical curve with bezier/quadratic canvas calls.
       - The specific constants are starting values; minor visual tuning during Task 2 is allowed, but keep the single-source-of-truth property: DOM nodes, SVG baseline, and canvas export must all derive from these same exported values.
  </action>
  <verify>
    <automated>npx tsc --noEmit && ls public/companies/*.png | grep -c png</automated>
  </verify>
  <done>tsc passes with the two new modules present; `ls public/companies/*.png` lists exactly 5 files including tecent.png; providers.ts exports 10 providers (4 us, 6 cn) in registry order; computeArcPositions(1) centers at x=0.5 and computeArcPositions(n) spans x 0.10..0.90.</done>
</task>

<task type="auto">
  <name>Task 2: Arc view in app.ts — tabs, chips, winner fallback, marker, DESIGN.md chrome</name>
  <files>src/app.ts, src/styles.css</files>
  <action>
    Implements D-03, D-04, D-05 (rendering), D-06, D-07, D-08.

    Branch structure in `renderApp` (D-08): when `editor=1`, render the EXISTING classic markup path — arrow layer + `modelOrder.map(createModelMarkup)` + editor panel + `setupLayoutEditor` + the existing classic `hydrateWinner` flow — completely unchanged, including its old providerMap behavior. All new work below applies only to the non-editor branch. Do not restyle editor controls (AGENTS.md exception) and keep the `meme-canvas` class on the stage container in both branches.

    View + filter state (D-03, D-04):
    - Read `?view=` from URLSearchParams; validate against ViewId; default 'all'. Sync with history.replaceState mirroring the existing `syncSortQuery` pattern (keep `?sort=` sync as-is).
    - Level 2 chip state: an in-memory Set of disabled ProviderIds kept per view region for the session (all chips ON by default). Active roster = providersForView(view) minus disabled ids.
    - Level 3: keep the existing sortOptions select and its refetch-on-change behavior verbatim.

    Fetch + caching (D-04, D-06):
    - `buildModelsUrl` now derives `model_authors` from the full registry (all 10 ids via providers.map on id) — replaces the hardcoded `modelAuthors` const, and note this ADDS minimax which the old list lacked.
    - Fetch once per sort (initial load + sort change), keep AbortController/requestId guards. Cache the ranked `OpenRouterModel[]` from the last successful response in a module/closure variable. Tab and chip changes re-derive the winner and re-render the arc from this cache WITHOUT refetching.

    Winner selection (D-06):
    - Winner provider = first entry in the cached ranked list whose `id.split('/')[0]` is in the active roster; the matching OpenRouterModel is the tooltip payload.
    - If the cache is empty, the fetch failed, or no ranked model matches the roster: fall back to the first provider in the active roster (registry order) with NO tooltip payload.
    - Marker is visible whenever the roster is non-empty — including during fetch and after fetch errors (fallback winner). Only an empty roster (all chips off) hides the marker; then show a status message via the existing data-live-status / data-sort-status elements.

    Arc rendering (D-05):
    - Non-editor stage: an SVG layer (reuse viewBox 0 0 1000 1000) containing a single path from `buildArcBaselinePath(1000)`, stroked dark (#111111 family, no fill), behind absolutely-positioned provider nodes.
    - Nodes: for the active roster call `computeArcPositions(roster.length)` and render one node per provider (logo img from assetPath + small provider label) positioned with the existing --x/--y/--w custom-property + percent technique from `createModelMarkup`. Re-render nodes on every view/chip change.
    - Winner emphasis: winner node gets an active class scaling it up (roughly 1.25-1.3x via transform or width boost) and a raised z-index; the shared meme subtitle line ("Introducing the world's most powerful model", existing `sharedSubtitle` const) renders once, attached near the winner only — not under every node.
    - Marker: reuse the existing `.marker` element (two spans, second reading the asterisked "here*" to match the canvas text already changed in the working tree), positioned above the winner node: x = winner.x, y = winner.y - winner.width * 0.75, clamped to stay >= 0.06 from the top. Keep it #ef3b2d (D-07 exemption).
    - Tooltip: reuse `.winner-tooltip` with the existing buildTooltipMarkup + pointerenter/pointerleave/focus/blur wiring, but position it relative to the winner's arc position (below the node, alignment center, clamped inside the canvas). Attach hover handlers only when a ranked payload exists (fallback winner shows marker but no tooltip). Preserve the cleanup-function pattern so listeners from a previous winner are removed on re-render.

    Page chrome + styles (D-07), all in styles.css using DESIGN.md tokens (white canvas, #e5e5e5 hairline borders, #0a0a0a/#737373 text, Geist/Inter, 10px control radius, 14px card radius, compact 8px gaps):
    - Header bar above the stage: site title at left (semibold, tight tracking), region tabs at right or below.
    - Tabs "All models" / "US models" / "Chinese models": hairline-bordered segmented control, 10px radius; active segment uses #f2f2f2 mist background with #0a0a0a weight-500 text (NOT filled black — the download button is already the single filled element per DESIGN.md).
    - Provider chips row: pill chips (radius 9999px, 12-13px weight 500). ON state: white background, #0a0a0a border and text. OFF state: hairline #e5e5e5 border, #737373 text. Each chip toggles its provider on click; use buttons with aria-pressed.
    - Keep sort panel + tooltip styling in their current DESIGN.md-compliant form. Do not restructure `.meme-canvas` sizing/aspect behavior; arc content lives inside it. Editor-mode CSS untouched.
    - Add responsive handling consistent with the existing 640px breakpoint (tabs/chips wrap, node labels shrink).

    Do NOT delete the classic-path functions (createModelMarkup, createArrowMarkup, providerMap, modelAnchors usage, setupLayoutEditor, classic hydrateWinner) — editor mode still needs them (D-08). New arc hydration should be a separate function rather than mutating the classic one.
  </action>
  <verify>
    <automated>npx tsc --noEmit && npm run build</automated>
  </verify>
  <done>Build passes. Default load renders header + tabs + chips + arc with 10 nodes and visible marker; ?view=us shows 4 nodes, ?view=cn shows 6; toggling a chip removes its node and recomputes the winner without a network request; unmatched-winner case falls back to first roster provider with marker still visible; ?editor=1 renders the classic 5-model meme with working editor panel.</done>
</task>

<task type="auto">
  <name>Task 3: Arc PNG export, README pair update, full verification</name>
  <files>src/app.ts, README.md, README.zh.md</files>
  <action>
    Implements D-09, D-10, D-11.

    Export (D-09) — replace the classic-grid export path used by the download button (the button only exists in non-editor mode, so export always renders the arc view):
    - New export function (e.g. renderArcPngBlob) taking the active roster, the winner provider id, and whether a ranked payload exists. Reuse the existing exportCanvas/toBlob/downloadBlob plumbing and `canvas` dimensions from src/config/canvas.ts.
    - Draw order: white background fill; arc baseline stroked from the SAME arcLayout control points scaled to canvas.width/canvas.height (quadraticCurveTo), matching the on-screen curve; each visible provider image loaded via the existing loadImage helper and drawn centered at its ArcPosition (width fraction * canvas.width, height from natural aspect ratio) with the winner drawn at its emphasized scale; provider labels under each node in a small dark sans; the shared subtitle near the winner; finally the red #ef3b2d "You're"/"here*" marker text above the winner (reuse the drawMarker text treatment, repositioned to the arc marker coordinates from Task 2).
    - Wire the download button to the new function, sourcing state from the app's current view/roster/winner (e.g. via dataset attributes on the meme canvas or direct closure state — replace getWinnerModelKeyForExport's ModelKey-based lookup with a provider-id-based one). Filename pattern includes view and sort, e.g. powerful-model-arc-{view}-{sort}.png. The classic drawModelNode/drawArrowLayer/drawMarker helpers may remain for reference by the classic path but must no longer be reachable from the download button.

    READMEs (D-10) — update README.md and README.zh.md in the SAME commit (AGENTS.md convention):
    - Document: the arc layout replacing the fixed meme grid; the three views and ?view=all|us|cn param; the three-level filter system (region tabs, provider chips, ranking metric select with refetch); the 10 tracked providers split US/CN including the new minimax coverage; the always-visible marker with ranked fallback; PNG download of the arc view; ?editor=1 classic meme unchanged. Keep README.zh.md content-equivalent to README.md.

    Final gate (D-11): run the full production build and fix anything it surfaces.
  </action>
  <verify>
    <automated>npm run build && grep -qi "view" README.md && grep -q "US" README.zh.md</automated>
  </verify>
  <done>npm run build (tsc && vite build) passes clean; download button produces an arc-view PNG with baseline, filtered provider images, and red marker on the winner; README.md and README.zh.md both describe the views/filters and were updated together.</done>
</task>

</tasks>

<verification>
- `npm run build` passes (tsc strict + vite production build) — the automated gate for all three tasks.
- Optional human smoke test via `npm run dev`: (1) default load shows arc of 10 with red marker on ranked winner and hover tooltip; (2) tabs switch to US (4) / Chinese (6) and update ?view=; (3) chip toggle drops a node and re-picks the winner with no new network request in DevTools; (4) turning off the winner's chip moves the marker, never hides it while chips remain; (5) ?editor=1 shows the classic meme + editor panel; (6) Download image saves an arc PNG.
- Commit per task on branch `feat/arc-redesign` (D-01); README.md + README.zh.md land in the same commit.
</verification>

<success_criteria>
- All must_haves truths hold: three views synced to ?view=, three-level filters, always-visible marker with ranked fallback, arc layout from index/count, DESIGN.md chrome with red marker exemption, editor mode untouched, arc PNG export, synchronized READMEs, green build.
</success_criteria>

<output>
Create `.planning/quick/260726-rpu-arc-redesign-region-views-three-level-fi/260726-rpu-SUMMARY.md` when done.
</output>
