# Pitfalls Research

**Domain:** fast static meme tracker with one live API fetch
**Researched:** 2026-07-08
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: Red Sign Cannot Map the Winner

**What goes wrong:**
OpenRouter returns a top model from a provider that has no corresponding local image target, so the red sign has nowhere credible to go.

**Why it happens:**
The API author list includes more providers than the current `popular_models/` inventory.

**How to avoid:**
Implement explicit provider mapping and an unsupported-winner fallback. For v1, supported targets are `chatgpt`, `claude`, `deepseek`, `gemini`, and `grok`.

**Warning signs:**
Top model id prefix is not recognized or maps to a missing asset.

**Phase to address:**
Phase 2.

---

### Pitfall 2: Tooltip Becomes a Dashboard

**What goes wrong:**
Hover details grow into model cards, comparisons, or benchmark tables.

**Why it happens:**
Model metadata is tempting to expose once fetched.

**How to avoid:**
Limit hover details to name/id, input modalities, output modalities, and pricing.

**Warning signs:**
New UI panels, filters, or persistent metadata sections appear.

**Phase to address:**
Phase 3.

---

### Pitfall 3: Image Coordinates Drift Across Viewports

**What goes wrong:**
The red sign points to the wrong visual location on mobile or wide screens.

**Why it happens:**
Absolute pixel coordinates are used without stable image dimensions or responsive constraints.

**How to avoid:**
Use a stable coordinate system tied to the rendered image bounds and verify desktop/mobile screenshots.

**Warning signs:**
The sign looks correct on one viewport but not another.

**Phase to address:**
Phase 1 and Phase 3.

---

### Pitfall 4: API Failure Makes the Meme Blank

**What goes wrong:**
OpenRouter request failure prevents the page from rendering.

**Why it happens:**
The render path depends on live data before showing the static assets.

**How to avoid:**
Render the meme immediately, then overlay loading/error/unsupported state without hiding the image.

**Warning signs:**
Blank first paint or console errors on network failure.

**Phase to address:**
Phase 2.

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Hard-code current winner | Very fast demo | Breaks the core live-update promise | Never for final v1 |
| Pixel-only red sign coordinates | Quick placement | Breaks on responsive layouts | Acceptable only during initial tuning |
| One giant script file | Fast start | Harder to test winner mapping | Acceptable for throwaway prototype, not v1 |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| OpenRouter API | Assuming every response has modalities/pricing fields | Null-safe parsing and fallback labels |
| OpenRouter sort order | Re-sorting locally by date/name | Use returned order; first item wins for v1 |
| Local assets | Matching by display name only | Match by provider/id prefix and configured target key |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Large uncompressed images | Slow first paint | Optimize assets before build/deploy | Immediately on mobile |
| Polling API | Unnecessary network traffic | Fetch once per page open | Any sustained usage |
| Heavy UI framework | Slow load for small value | Minimal frontend stack | Before launch |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Adding API keys to client | Key exposure | Use only public endpoint for v1 |
| Rendering unsanitized API text as HTML | XSS risk | Render metadata as text |
| Proxying arbitrary URLs later | SSRF/open proxy risk | If proxy needed, hard-code allowed endpoint |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Meme hidden by loading state | Product feels broken | Render meme first, sign second |
| Hover panel covers the red sign | Core joke is obscured | Position tooltip away from sign |
| Too much metadata | Stops feeling like a meme | Keep hover details short |

## "Looks Done But Isn't" Checklist

- [ ] **Live update:** Verify the app fetches OpenRouter on page open, not from hard-coded sample data.
- [ ] **Provider mapping:** Verify top `anthropic/*`, `openai/*`, `google/*`, `x-ai/*`, and `deepseek/*` ids map to expected targets.
- [ ] **Responsive placement:** Verify red sign placement on desktop and mobile.
- [ ] **Failure handling:** Verify API failure keeps the meme visible.

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Unsupported winner | LOW | Show unsupported message and leave sign in neutral/loading position |
| Coordinate drift | MEDIUM | Convert coordinates to percentages tied to image bounds |
| API blocked by CORS | MEDIUM | Add tiny serverless proxy for the single allowed endpoint |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Coordinate drift | Phase 1 and Phase 3 | Screenshot desktop/mobile |
| Unsupported winner | Phase 2 | Unit test provider mapping |
| Dashboard creep | Phase 3 | Verify no table/card/filter UI exists |
| API failure blank page | Phase 2 | Simulate failed fetch |

## Sources

- User constraints from project initialization.
- OpenRouter endpoint sample response on 2026-07-08.
- Local asset inventory.

---
*Pitfalls research for: fast AI model meme tracker*
*Researched: 2026-07-08*
