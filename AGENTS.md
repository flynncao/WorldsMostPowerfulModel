<!-- GSD:project-start source:PROJECT.md -->

## Project

**Powerful Model Meme Tracker**

Powerful Model Meme Tracker is a fast, single-page meme website that shows the latest high-ranked AI model from major labs using an exact image-based meme layout. On each page open, it fetches OpenRouter once using the configured public models endpoint and moves a red "you are here" / "most powerful model" sign onto the matching model image from `popular_models/`.

The v1 experience is intentionally narrow: only the meme picture replica itself, with lightweight hover details for the winning model such as input modalities, output modalities, and pricing. There is no dashboard, no comparison table, and no crawler.

**Core Value:** Users instantly see which major-lab AI model is currently the hype king, marked directly on the meme image with a red sign.

### Constraints

- **Data source**: Use only the supplied OpenRouter public API endpoint once per page open - avoids crawler complexity and keeps the site fast.
- **Scope**: Single-page tracker only - no dashboard or comparison table in v1.
- **Assets**: Use images inside `popular_models/` for v1 - the red sign only moves to models represented by available images.
- **Performance**: Prioritize speed over rich features - minimal JavaScript, lightweight state, graceful fallback if the API fails.
- **UX**: The meme image is the product - hover details must not distract from or restructure the meme.

<!-- GSD:project-end -->

<!-- GSD:stack-start source:research/STACK.md -->

## Technology Stack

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

# If starting from scratch with Vite + TypeScript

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

- Use a static build deployed to any static host.
- Because the product only needs one public GET request on page open.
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

<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->

## Conventions

Conventions not yet established. Will populate as patterns emerge during development.

### Documentation

- Whenever `README.md` is changed, update `README.zh.md` in the same change so the Chinese version stays synchronized with the English version.

### UI Styling

- Apply `DESIGN.md` styles to all UI changes by default.
- Exception: do not force `DESIGN.md` styling onto Editor Mode controls or the meme replica main box (`class="meme-canvas"`). Preserve existing editor affordances and the meme canvas layout/appearance unless the user explicitly asks to change them.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->

## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->

## Project Skills

| Skill | Description | Path |
|-------|-------------|------|
| "speckit-analyze" | "Perform a non-destructive cross-artifact consistency and quality analysis across spec.md, plan.md, and tasks.md after task generation." | `.agents/skills/speckit-analyze/SKILL.md` |
| "speckit-checklist" | "Generate a custom checklist for the current feature based on user requirements." | `.agents/skills/speckit-checklist/SKILL.md` |
| "speckit-clarify" | "Identify underspecified areas in the current feature spec by asking up to 5 highly targeted clarification questions and encoding answers back into the spec." | `.agents/skills/speckit-clarify/SKILL.md` |
| "speckit-constitution" | "Create or update the project constitution from interactive or provided principle inputs, ensuring all dependent templates stay in sync." | `.agents/skills/speckit-constitution/SKILL.md` |
| "speckit-converge" | "Assess the current codebase against the feature's spec, plan, and tasks, then append any remaining unbuilt work as new tasks to tasks.md so implement can complete it." | `.agents/skills/speckit-converge/SKILL.md` |
| "speckit-implement" | "Execute the implementation plan by processing and executing all tasks defined in tasks.md" | `.agents/skills/speckit-implement/SKILL.md` |
| "speckit-plan" | "Execute the implementation planning workflow using the plan template to generate design artifacts." | `.agents/skills/speckit-plan/SKILL.md` |
| "speckit-specify" | "Create or update the feature specification from a natural language feature description." | `.agents/skills/speckit-specify/SKILL.md` |
| "speckit-tasks" | "Generate an actionable, dependency-ordered tasks.md for the feature based on available design artifacts." | `.agents/skills/speckit-tasks/SKILL.md` |
| "speckit-taskstoissues" | "Convert existing tasks into actionable, dependency-ordered GitHub issues for the feature based on available design artifacts." | `.agents/skills/speckit-taskstoissues/SKILL.md` |
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->

## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:

- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->

<!-- GSD:profile-start -->

## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
