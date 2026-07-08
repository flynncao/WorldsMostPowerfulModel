# Walking Skeleton — Powerful Model Meme Tracker

**Phase:** 1
**Generated:** 2026-07-08

## Capability Proven End-to-End

A visitor can open a locally served single-page app and immediately see the static meme replica with supported model assets and a visible red marker rendered from local files.

## Architectural Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Framework | Vite + TypeScript vanilla frontend | The project is a greenfield static page, and the research explicitly recommends a Vite + TypeScript vanilla scaffold for fast startup and typed layout config. |
| Data layer | No database in the project architecture; Phase 1 uses local static assets only | This product is frontend-first and the current slice proves the meme experience without inventing a backend or persistence layer. |
| Auth | None | The tracker has no user accounts or protected routes in the roadmap. |
| Deployment target | Static build output with documented local run commands (`npm run dev`, `npm run build`, `npm run preview`) | A static host is the intended architecture, and local commands are sufficient for the walking skeleton in this frontend-only phase. |
| Directory layout | Root Vite scaffold with `public/` for served assets and `src/config/*` for canvas and anchor metadata | The layout keeps runtime assets deterministic and gives later phases a stable place to extend winner mapping and hover logic. |

## Stack Touched in Phase 1

- [x] Project scaffold (framework, build, testable build command)
- [x] Routing or entry surface — one real single-page entry at `index.html`
- [ ] Database — not part of this project architecture
- [x] UI — the meme composition and visible marker render in the browser
- [x] Deployment — documented local run/build commands prove the static stack end to end

## Out of Scope (Deferred to Later Slices)

- OpenRouter fetching and winner selection
- Provider-to-target mapping from live model ids
- Unsupported-provider handling
- Hover metadata panels
- Desktop/mobile visual regression automation
- Any dashboard, table, filter, or history UI

## Subsequent Slice Plan

Each later phase adds one vertical slice on top of this skeleton without altering its architectural decisions:

- Phase 2: Fetch the supplied OpenRouter endpoint once, choose the first returned model, and move the existing red marker to the supported target when a provider maps cleanly.
- Phase 3: Add hover details for the chosen winner and verify the meme layout across desktop and mobile without disturbing the meme-first composition.
