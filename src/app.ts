import { canvas } from './config/canvas';
import {
  markerAnchor,
  markerCleanup,
  modelAnchors,
  modelCleanup,
  type ModelKey,
} from './config/anchors';

const modelOrder: ModelKey[] = ['chatgpt', 'grok', 'deepseek', 'gemini', 'claude'];

function pct(value: number): string {
  return `${(value * 100).toFixed(3)}%`;
}

function createModelMarkup(model: ModelKey): string {
  const anchor = modelAnchors[model];
  const cleanup = modelCleanup[model];

  return `
    <div
      class="model-cleanup model-cleanup--${model}"
      aria-hidden="true"
      style="--x:${pct(cleanup.x)}; --y:${pct(cleanup.y)}; --w:${pct(cleanup.width)}; --h:${pct(cleanup.height)};"
    ></div>
    <img
      class="model-layer model-layer--${model}"
      src="${anchor.assetPath}"
      alt="${anchor.alt}"
      style="--x:${pct(anchor.x)}; --y:${pct(anchor.y)}; --w:${pct(anchor.width)};"
    />
  `;
}

export function renderApp(root: HTMLDivElement): void {
  root.innerHTML = `
    <main class="page-shell">
      <section class="meme-stage" aria-label="Powerful Model Meme Tracker">
        <div class="meme-canvas" style="--canvas-width:${canvas.width}; --canvas-height:${canvas.height};">
          <img class="meme-base" src="${canvas.baseImagePath}" alt="${canvas.alt}" />
          ${modelOrder.map(createModelMarkup).join('')}
          <div
            class="marker-cleanup"
            aria-hidden="true"
            style="--x:${pct(markerCleanup.x)}; --y:${pct(markerCleanup.y)}; --w:${pct(markerCleanup.width)}; --h:${pct(markerCleanup.height)};"
          ></div>
          <div
            class="marker"
            aria-label="Current most powerful model marker"
            style="--x:${pct(markerAnchor.x)}; --y:${pct(markerAnchor.y)};"
          >
            <span>You&rsquo;re</span>
            <span>here</span>
          </div>
        </div>
      </section>
    </main>
  `;
}
