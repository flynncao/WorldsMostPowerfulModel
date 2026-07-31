<p align="center">
  <img src="./public/memes/example1.png" alt="Powerful Model Meme Tracker reference meme" width="360" />
</p>

# Powerful Model Meme Tracker

> **Language**: [中文](./README.zh.md)

[![Version](https://img.shields.io/badge/version-v0.0.1-111111?style=flat-square)](https://github.com/)
[![Vite](https://img.shields.io/badge/Vite-8.1-646cff?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-blue?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Zero runtime deps](https://img.shields.io/badge/runtime_deps-0-16a34a?style=flat-square)](package.json)

A fast single-page meme tracker that places the red "You're here*" marker on the current high-ranked AI model from major labs.

The app fetches OpenRouter's public models endpoint on page load, ranks the tracked providers, and marks the winner on a classic circular meme of provider logos: no dashboard, no crawler, no comparison table.

## Features

- **Circular meme layout**: the default view expands the original main-branch visual into a true circle of all 10 tracked provider logos and clockwise arrows.
- **Region views**: controls for **All models** / **US models** / **Chinese models** filter the circle and sync to `?view=all|us|cn` (default `all`).
- **Three-level filters**: region tabs → provider chips (toggle individual providers without refetching) → ranking metric select (refetches and re-ranks, synced to `?sort=`).
- **Always-visible marker**: the red marker lands on the first ranked model whose author is in the active roster; if nothing matches (or the fetch fails), it falls back to the first visible provider — it is only hidden when every chip is off.
- **Hover details**: shows the winning model's id, modalities, and token pricing when ranked data exists.
- **PNG download**: exports the current circular meme (visible providers, arrows, and red winner marker) as `powerful-model-meme-{view}-{sort}.png`.
- **Editable layout**: local `?editor=1` mode still renders the classic 5-model meme with arrow/model editing, unchanged.
- **Static deployable**: Vite build output can be hosted by any static web host.

> [!NOTE]
> The ranking source is intentionally simple: OpenRouter's selected `sort` response order is treated as the v1 authority. The default is `sort=coding-high-to-low`.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 20 or newer
- npm

### Install

```bash
npm install
```

### Run Locally

```bash
npm run dev
```

Open the local URL printed by Vite, usually:

```text
http://localhost:5173/
```

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Layout Editor

Open the editor with:

```text
http://localhost:5173/?editor=1
```

Editor mode retains the original main-branch 5-model meme and editor interface.

The editor supports two modes:

- **Arrows**: drag Bezier handles to adjust arrow curves.
- **Models**: drag a bound model image + intro text group, use the width slider to resize one model, or preview all image sizes with the global scale slider.

Use **Apply scale** to bake the global preview scale into per-model widths before saving.

Click **Save file** while running the Vite dev server to persist changes into:

- `src/config/arrow-paths.json`
- `src/config/model-layout.json`

> [!IMPORTANT]
> Direct file saving is a development-only Vite middleware. In a production build, the editor can render, but it should not be treated as a write-enabled admin surface.

## How It Works

On each page load, the app requests the selected sort method for all 10 tracked authors. By default, it requests:

```text
https://openrouter.ai/api/v1/models?sort=coding-high-to-low&model_authors=openai,anthropic,google,x-ai,deepseek,moonshotai,z-ai,tencent,xiaomi,minimax
```

Changing the sort selector updates `?sort=...` in the URL and immediately refetches the winner. Supported values include the documented OpenRouter model sorts plus `coding-high-to-low` and `intelligence-high-to-low`.

Switching region tabs or toggling provider chips re-derives the winner from the cached response without a new network request. The winner is the first ranked model whose author (model id prefix) is in the active roster:

| Author slug | Label | Region |
| --- | --- | --- |
| `openai` | ChatGPT | US |
| `anthropic` | Claude | US |
| `google` | Gemini | US |
| `x-ai` | Grok | US |
| `deepseek` | DeepSeek | CN |
| `moonshotai` | Moonshot AI | CN |
| `z-ai` | Z.ai | CN |
| `tencent` | Tencent | CN |
| `xiaomi` | Xiaomi | CN |
| `minimax` | MiniMax | CN |

If no ranked model matches the active roster (or the request fails), the marker falls back to the first visible provider in registry order and the hover tooltip is omitted. The marker is only hidden when every provider chip is turned off.

## Project Structure

```text
.
├── public/
│   ├── companies/          # Browser-served CN provider logo assets
│   ├── memes/              # Reference meme image used by the app/readme
│   └── popular_models/     # Browser-served model logo assets
├── src/
│   ├── app.ts              # Circular view, filters, OpenRouter fetch, export, editor logic
│   ├── styles.css          # Circular layout, classic page shell, editor controls, responsive rules
│   └── config/
│       ├── anchors.ts      # Classic-meme model metadata (editor mode)
│       ├── circleLayout.ts # Circular position, arrow, and marker calculations
│       ├── arrow-paths.json
│       ├── arrowPaths.ts   # Arrow types and SVG path helpers
│       ├── canvas.ts
│       ├── model-layout.json
│       └── providers.ts    # Provider registry with region metadata
├── vite.config.ts          # Dev-only JSON save endpoint
└── package.json
```

## Customizing

### Adjust Arrow Curves

Use `?editor=1`, switch to **Arrows**, drag the handles, and save. The JSON uses the existing SVG `viewBox="0 0 1000 1000"` coordinate system.

### Adjust Model Placement

Use `?editor=1`, switch to **Models**, drag each group, adjust width, and save. The JSON stores normalized `x`, `y`, and `width` values.

### Add Another Provider

To track a new provider on the circle:

1. Add a logo under `public/companies/`.
2. Add a registry entry in `src/config/providers.ts` — the `id` must equal the OpenRouter author slug, and the registry order defines both clockwise placement and fallback priority.

Circle positions and connecting arrows are computed from the active provider count, so no layout tuning is required.

## Deployment

Build the static site:

```bash
npm run build
```

Deploy the generated `dist/` directory to any static host.

> [!WARNING]
> The app calls OpenRouter directly from the browser. If CORS, rate limits, or deployment policy become a problem, add a tiny serverless proxy that forwards only the configured public endpoint.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build the production bundle |
| `npm run preview` | Serve the built app locally |
