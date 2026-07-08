# Feature Research

**Domain:** fast static meme tracker with one live API fetch
**Researched:** 2026-07-08
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Meme image as first and primary screen | The product is the meme, not a dashboard | LOW | Use existing local images |
| Live winner fetch on page open | Core promise is latest powerful model | LOW | Fetch the supplied OpenRouter URL once |
| Provider-to-image mapping | The red sign must land on a known model image | MEDIUM | Map OpenRouter ids/authors to `claude`, `chatgpt`, `gemini`, `grok`, `deepseek` |
| Red "you are here" indicator | Main visual joke and core value | MEDIUM | Position over matching model target |
| Hover details on winner | User asked for useful details without rich UI | LOW | Show model name, id, modalities, pricing |
| Fast failure fallback | API may fail or return an unsupported provider | LOW | Keep meme visible and show unobtrusive fallback text |

### Differentiators (Competitive Advantage)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Exact image-based meme replica | Stronger meme impact than generic charts | MEDIUM | Requires careful image composition and sign positioning |
| No comparison table | Keeps the joke clean and fast | LOW | Explicitly avoid feature creep |
| OpenRouter intelligence-sort source | Simple live freshness without benchmark debates | LOW | Treat first API result as v1 winner |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Dashboard or comparison table | Looks more informative | User explicitly rejected it and it dilutes the meme | Hover-only details |
| Crawler/benchmark scraping | Appears more objective | Fragile, slow, and not requested | OpenRouter endpoint only |
| Huge provider list | More complete coverage | Red sign cannot target assets that do not exist | Support current `popular_models/` first |

## Feature Dependencies

```text
OpenRouter fetch
  -> Winner selection
    -> Provider mapping
      -> Red sign placement
        -> Hover details

Local assets
  -> Meme composition
    -> Responsive visual verification
```

### Dependency Notes

- **Red sign placement requires provider mapping:** The winner id must map to an available image target before the sign can move.
- **Hover details require API response parsing:** The tooltip should reuse the fetched model object instead of making another request.
- **Responsive visual verification requires final layout:** Coordinates cannot be trusted until image sizing behavior is fixed.

## MVP Definition

### Launch With (v1)

- [ ] Static single-page app using local meme/model assets.
- [ ] One OpenRouter fetch on page open using the exact supplied URL.
- [ ] First returned model selected as "hype king" / "most powerful model".
- [ ] Red sign moves to the matching supported model image.
- [ ] Hover details show model id/name, modalities, and pricing.
- [ ] Fast fallback when the API fails or winner has no supported image.

### Add After Validation (v1.x)

- [ ] More provider image targets if new assets are added.
- [ ] Manual coordinate tuning UI or config helper if sign placement becomes hard to maintain.
- [ ] Small cache timestamp display if users ask when the ranking was fetched.

### Future Consideration (v2+)

- [ ] Historical winner timeline.
- [ ] User-selectable meme templates.
- [ ] Optional benchmark explanation page.

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Meme composition | HIGH | MEDIUM | P1 |
| OpenRouter fetch | HIGH | LOW | P1 |
| Winner selection | HIGH | LOW | P1 |
| Red sign placement | HIGH | MEDIUM | P1 |
| Hover details | MEDIUM | LOW | P1 |
| Fallback states | MEDIUM | LOW | P1 |
| More providers | MEDIUM | MEDIUM | P2 |
| History | LOW | MEDIUM | P3 |

## Competitor Feature Analysis

| Feature | Generic AI leaderboard | Meme tracker v1 |
|---------|------------------------|-----------------|
| Ranking source | Often benchmark tables | OpenRouter intelligence sort |
| Main display | Table/cards | Meme image replica |
| Details | Dense comparison fields | Hover-only metadata |
| Update model | Periodic/manual | Once per page open |

## Sources

- User-supplied OpenRouter endpoint and product constraints.
- Local `popular_models/` image inventory.

---
*Feature research for: fast AI model meme tracker*
*Researched: 2026-07-08*
