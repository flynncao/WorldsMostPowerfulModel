<p align="center">
  <img src="./public/memes/example1.png" alt="Powerful Model Meme Tracker reference meme" width="360" />
</p>

# Powerful Model Meme Tracker

> **Language**: [中文](./README.zh.md)

[![Version](https://img.shields.io/badge/version-v0.0.1-111111?style=flat-square)](https://github.com/)
[![Vite](https://img.shields.io/badge/Vite-8.1-646cff?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-blue?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Zero runtime deps](https://img.shields.io/badge/runtime_deps-0-16a34a?style=flat-square)](package.json)

A fast single-page meme tracker that places the red "You're here" marker on the current high-ranked AI model from major labs.

The app fetches OpenRouter's public models endpoint on page load, maps the top model provider to a local meme asset, and keeps the experience focused on the image-based joke: no dashboard, no crawler, no comparison table.

## Features

- **Meme-first layout**: local model images arranged to match the reference "world's most powerful model" meme.
- **Live winner marker**: moves the red marker to the represented provider returned first by OpenRouter.
- **Sort selector**: switches the OpenRouter `sort` method and immediately refetches the current winner.
- **Hover details**: shows the winning model's id, modalities, and token pricing without restructuring the meme.
- **Editable layout**: local `?editor=1` mode for tuning arrow curves and model image/text positions.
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

On each page load, the app requests the selected sort method. By default, it requests:

```text
https://openrouter.ai/api/v1/models?sort=coding-high-to-low&model_authors=anthropic,openai,x-ai,google,deepseek,moonshotai,z-ai,tencent,xiaomi
```

Changing the sort selector updates `?sort=...` in the URL and immediately refetches the winner. Supported values include the documented OpenRouter model sorts plus `coding-high-to-low` and `intelligence-high-to-low`.

The first returned model id is parsed by provider prefix and mapped to one of the local model keys:

| Provider | Local model |
| --- | --- |
| `openai` | `chatgpt` |
| `x-ai` | `grok` |
| `deepseek` | `deepseek` |
| `google` | `gemini` |
| `anthropic` | `claude` |

If the returned provider is not represented locally, the marker is hidden and a screen-reader status message explains why.

## Project Structure

```text
.
├── public/
│   ├── memes/              # Reference meme image used by the app/readme
│   └── popular_models/     # Browser-served model logo assets
├── src/
│   ├── app.ts              # DOM rendering, OpenRouter fetch, editor logic
│   ├── styles.css          # Meme layout, editor controls, responsive rules
│   └── config/
│       ├── anchors.ts      # Static model metadata and provider-facing anchors
│       ├── arrow-paths.json
│       ├── arrowPaths.ts   # Arrow types and SVG path helpers
│       ├── canvas.ts
│       └── model-layout.json
├── vite.config.ts          # Dev-only JSON save endpoint
└── package.json
```

## Customizing

### Adjust Arrow Curves

Use `?editor=1`, switch to **Arrows**, drag the handles, and save. The JSON uses the existing SVG `viewBox="0 0 1000 1000"` coordinate system.

### Adjust Model Placement

Use `?editor=1`, switch to **Models**, drag each group, adjust width, and save. The JSON stores normalized `x`, `y`, and `width` values.

### Add Another Provider

To represent a new provider in the meme:

1. Add a logo under `public/popular_models/`.
2. Add static metadata in `src/config/anchors.ts`.
3. Add layout values in `src/config/model-layout.json`.
4. Add a provider mapping in `src/app.ts`.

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
