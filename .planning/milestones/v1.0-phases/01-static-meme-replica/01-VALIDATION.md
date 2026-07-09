---
phase: 01
slug: static-meme-replica
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-07-08
---

# Phase 01 - Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vite build gate plus manual browser checks for the static meme slice |
| **Config file** | `package.json` build scripts after 01-01 scaffold execution |
| **Quick run command** | `npm run build` |
| **Full suite command** | `npm run build` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm run build`
- **After every plan wave:** Run `npm run build`
- **Before `$gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 01-01-01 | 01 | 1 | MEME-01, PERF-01 | T-01-SC | Scaffold builds cleanly after dependency approval and contains no network bootstrap behavior | smoke | `npm run build` | ❌ W0 | ⬜ pending |
| 01-02-01 | 02 | 2 | MEME-02 | T-01-03 | Approved local runtime assets are staged at deterministic public paths without introducing new UI behavior | smoke | `npm run build` | ❌ W0 | ⬜ pending |
| 01-03-01 | 03 | 3 | MEME-01, MEME-02, MEME-03, PERF-01 | T-01-05 | Static meme layout, supported model overlays, and the resolved red sign-style marker render from local assets and remain network-free | smoke + manual visual | `npm run build` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `package.json` - add Vite build scripts
- [ ] `tsconfig.json` - add TypeScript compiler settings
- [ ] `src/main.ts` - add application entrypoint
- [ ] `src/app.ts` - add single-page meme renderer
- [ ] `src/styles.css` - add responsive aspect-ratio layout
- [ ] `src/config/canvas.ts` - add intrinsic meme canvas metadata
- [ ] `src/config/anchors.ts` - add normalized coordinate map for model and sign placement

*No dedicated automated test framework is required in this phase; the build gate and manual visual checks cover the slice.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Meme-first page is the only primary screen | MEME-01 | Layout intent is visual and no UI test harness exists yet | Run `npm run dev`, open the page, and confirm the meme is the primary and only substantive UI |
| Resolved red sign-style marker stays attached at desktop and mobile widths | MEME-03 | Responsive placement accuracy is easier to verify visually in Phase 1 than through automation | Resize from desktop to narrow mobile width and confirm the sign-style marker still points at the same target |
| Page contains no dashboard chrome or live-data UI | MEME-02, PERF-01 | Scope compliance is best checked against the rendered page | Confirm there are no tables, filters, cards, network-fed details, unsupported-provider states, or hover panels |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
