import { canvas } from './config/canvas';
import {
  defaultModelLayout,
  modelAnchors,
  type ModelKey,
  type ModelLayout,
  type ModelLayoutMap,
} from './config/anchors';
import {
  arrowPointKeys,
  buildArrowPath,
  cloneArrowCurves,
  defaultArrowCurves,
  type ArrowCurve,
  type ArrowPointKey,
  type Point,
} from './config/arrowPaths';
import {
  providers,
  providersForView,
  type Provider,
  type ProviderId,
  type ViewId,
} from './config/providers';
import {
  arcControl,
  arcEnd,
  arcStage,
  arcStart,
  buildArcBaselinePath,
  computeArcPositions,
  type ArcPosition,
} from './config/arcLayout';

const modelOrder: ModelKey[] = ['chatgpt', 'grok', 'deepseek', 'gemini', 'claude'];
const sharedSubtitle = "Introducing the world's most powerful model";
const openRouterModelsEndpoint = 'https://openrouter.ai/api/v1/models';
const sortOptions = [
  { value: 'coding-high-to-low', label: 'Coding high to low' },
  { value: 'intelligence-high-to-low', label: 'Intelligence high to low' },
  { value: 'pricing-low-to-high', label: 'Pricing low to high' },
  { value: 'pricing-high-to-low', label: 'Pricing high to low' },
  { value: 'context-high-to-low', label: 'Context high to low' },
  { value: 'throughput-high-to-low', label: 'Throughput high to low' },
  { value: 'latency-low-to-high', label: 'Latency low to high' },
  { value: 'most-popular', label: 'Most popular' },
  { value: 'top-weekly', label: 'Top weekly' },
  { value: 'newest', label: 'Newest' },
] as const;
const defaultSortOption = 'coding-high-to-low';
const providerMap: Record<string, ModelKey> = {
  anthropic: 'claude',
  openai: 'chatgpt',
  google: 'gemini',
  'x-ai': 'grok',
  deepseek: 'deepseek',
};
const viewBoxSize = 1000;
const editorSaveEndpoint = '/__editor/save-layout-config';
const modelLayoutKeys = ['x', 'y', 'width'] as const;
const markerOffsetScale = 0.52;
const modelCopyGap = 7;
const modelCopyOffsetY = -70;

type SortOption = (typeof sortOptions)[number]['value'];

type OpenRouterModel = {
  id: string;
  name?: string;
  architecture?: {
    input_modalities?: string[];
    output_modalities?: string[];
  };
  pricing?: {
    prompt?: string;
    completion?: string;
  };
};

type EditorState = {
  mode: 'arrows' | 'models';
  curves: ArrowCurve[];
  globalScale: number;
  modelLayout: ModelLayoutMap;
  selectedArrowId: string;
  selectedPointKey: ArrowPointKey;
  selectedModelKey: ModelKey;
  draggingPointKey?: ArrowPointKey;
  draggingArrowId?: string;
  draggingModelKey?: ModelKey;
};

type WinnerCleanup = () => void;
type LoadedModelImages = Record<ModelKey, HTMLImageElement>;

function pct(value: number): string {
  return `${(value * 100).toFixed(3)}%`;
}

function isSortOption(value: string): value is SortOption {
  return sortOptions.some((option) => option.value === value);
}

function getSelectedSort(): SortOption {
  const sort = new URLSearchParams(window.location.search).get('sort');

  return sort && isSortOption(sort) ? sort : defaultSortOption;
}

function syncSortQuery(sort: SortOption): void {
  const url = new URL(window.location.href);
  url.searchParams.set('sort', sort);
  window.history.replaceState(null, '', url);
}

function buildModelsUrl(sort: SortOption): string {
  const url = new URL(openRouterModelsEndpoint);
  url.searchParams.set('sort', sort);
  url.searchParams.set('model_authors', providers.map((provider) => provider.id).join(','));

  return url.toString();
}

const viewTabs: { id: ViewId; label: string }[] = [
  { id: 'all', label: 'All models' },
  { id: 'us', label: 'US models' },
  { id: 'cn', label: 'Chinese models' },
];
const defaultView: ViewId = 'all';

function isViewId(value: string): value is ViewId {
  return viewTabs.some((tab) => tab.id === value);
}

function getSelectedView(): ViewId {
  const view = new URLSearchParams(window.location.search).get('view');

  return view && isViewId(view) ? view : defaultView;
}

function syncViewQuery(view: ViewId): void {
  const url = new URL(window.location.href);
  url.searchParams.set('view', view);
  window.history.replaceState(null, '', url);
}

function clampCoordinate(value: number): number {
  return Math.max(0, Math.min(viewBoxSize, Math.round(value)));
}

function clampUnit(value: number): number {
  return Math.max(0.02, Math.min(0.98, Number(value.toFixed(4))));
}

function clampModelWidth(value: number): number {
  return Math.max(0.16, Math.min(0.48, Number(value.toFixed(4))));
}

function clampGlobalScale(value: number): number {
  return Math.max(0.65, Math.min(1.45, Number(value.toFixed(3))));
}

function cloneModelLayout(layout: ModelLayoutMap): ModelLayoutMap {
  return modelOrder.reduce((nextLayout, model) => {
    const source = layout[model];
    nextLayout[model] = {
      x: source.x,
      y: source.y,
      width: source.width,
    };
    return nextLayout;
  }, {} as ModelLayoutMap);
}

function createModelMarkup(model: ModelKey, layout = defaultModelLayout): string {
  const anchor = modelAnchors[model];
  const position = layout[model];

  return `
    <article
      class="model-node model-node--${model}"
      data-model-key="${model}"
      style="--x:${pct(position.x)}; --y:${pct(position.y)}; --w:${pct(position.width)};"
      tabindex="-1"
      aria-disabled="true"
    >
      <img
        class="model-layer model-layer--${model}"
        src="${anchor.assetPath}"
        alt="${anchor.alt}"
      />
      <p class="model-copy" aria-label="${anchor.title} announcement">
        ${sharedSubtitle}
      </p>
    </article>
  `;
}

function createArrowMarkup(curves: ArrowCurve[]): string {
  return curves
    .map(
      (curve) =>
        `<g class="arrow-group" data-arrow-group="${curve.id}">
          <path class="arrow-path" data-arrow-path="${curve.id}" d="${buildArrowPath(curve)}" marker-end="url(#arrowhead)" />
        </g>`,
    )
    .join('');
}

function createSortControlMarkup(selectedSort: SortOption): string {
  return `
    <aside class="sort-panel" aria-label="Model ranking controls">
      <label class="sort-panel__field">
        <span class="sort-panel__label">Sort method</span>
        <span class="sort-panel__select-shell">
          <select class="sort-panel__select" data-sort-select>
            ${sortOptions
              .map(
                (option) =>
                  `<option value="${option.value}"${option.value === selectedSort ? ' selected' : ''}>${option.label}</option>`,
              )
              .join('')}
          </select>
        </span>
      </label>
      <button class="sort-panel__download" type="button" data-download-meme>
        Download image
      </button>
      <p class="sort-panel__meta" data-sort-status aria-live="polite"></p>
    </aside>
  `;
}

function createViewTabsMarkup(activeView: ViewId): string {
  return `
    <nav class="view-tabs" aria-label="Region views" data-view-tabs>
      ${viewTabs
        .map(
          (tab) =>
            `<button
              class="view-tabs__tab${tab.id === activeView ? ' view-tabs__tab--active' : ''}"
              type="button"
              data-view-tab="${tab.id}"
              aria-pressed="${tab.id === activeView}"
            >${tab.label}</button>`,
        )
        .join('')}
    </nav>
  `;
}

function createProviderChipsMarkup(view: ViewId, disabledProviders: ReadonlySet<ProviderId>): string {
  return providersForView(view)
    .map(
      (provider) =>
        `<button
          class="provider-chip"
          type="button"
          data-provider-chip="${provider.id}"
          aria-pressed="${!disabledProviders.has(provider.id)}"
        >${provider.label}</button>`,
    )
    .join('');
}

function createArcNodeMarkup(
  provider: Provider,
  position: ArcPosition,
  index: number,
  isWinner: boolean,
  hasRankedPayload: boolean,
): string {
  const focusable = isWinner && hasRankedPayload;

  return `
    <article
      class="arc-node${isWinner ? ' arc-node--winner' : ''}"
      data-provider-id="${provider.id}"
      style="--x:${pct(position.x)}; --y:${pct(position.y)}; --w:${pct(position.width)}; --delay:${index * 45}ms;"
      tabindex="${focusable ? 0 : -1}"
      aria-disabled="${focusable ? 'false' : 'true'}"
    >
      <img class="arc-node__logo" src="${provider.assetPath}" alt="${provider.alt}" />
      <span class="arc-node__label">${provider.label}</span>
    </article>
  `;
}

type ArcWinner = {
  provider: Provider;
  model?: OpenRouterModel;
};

function selectArcWinner(
  roster: Provider[],
  rankedModels: OpenRouterModel[],
): ArcWinner | undefined {
  if (roster.length === 0) {
    return undefined;
  }

  for (const model of rankedModels) {
    if (!model.id) {
      continue;
    }

    const author = model.id.split('/')[0] ?? '';
    const provider = roster.find((entry) => entry.id === author);
    if (provider) {
      return { provider, model };
    }
  }

  return { provider: roster[0] };
}

function getArcMarkerPosition(position: ArcPosition): { x: number; y: number } {
  // position.width is a fraction of the stage WIDTH; the marker offset is
  // vertical, so convert through the 16:10 stage aspect before subtracting.
  // The marker sits above the scaled winner tile, pushed diagonally outward
  // so it never collides with the headline when a large tile lands high on
  // the arc.
  const tileHalfHeight =
    (position.width * arcWinnerScale * (arcStage.width / arcStage.height)) / 2;
  return {
    x: Math.max(0.06, Math.min(0.94, position.x + (position.x - 0.5) * 0.22)),
    y: Math.max(0.13, position.y - tileHalfHeight - 0.115),
  };
}

function createEditorPanelMarkup(curves: ArrowCurve[]): string {
  return `
    <aside class="editor-panel" data-editor-panel>
      <div class="editor-panel__section">
        <strong class="editor-panel__title">Layout editor</strong>
      </div>
      <label class="editor-panel__section">
        <span class="editor-panel__label">Mode</span>
        <select class="editor-panel__select" data-editor-mode>
          <option value="arrows">Arrows</option>
          <option value="models">Models</option>
        </select>
      </label>
      <label class="editor-panel__section">
        <span class="editor-panel__label">Arrow</span>
        <select class="editor-panel__select" data-editor-arrow-select>
          ${curves
            .map((curve) => `<option value="${curve.id}">${curve.id}</option>`)
            .join('')}
        </select>
      </label>
      <label class="editor-panel__section" data-editor-model-tools>
        <span class="editor-panel__label">Model group</span>
        <select class="editor-panel__select" data-editor-model-select>
          ${modelOrder
            .map((model) => `<option value="${model}">${model}</option>`)
            .join('')}
        </select>
      </label>
      <label class="editor-panel__section" data-editor-model-tools>
        <span class="editor-panel__label">Model width</span>
        <input class="editor-panel__range" type="range" min="0.16" max="0.48" step="0.005" data-editor-model-width />
      </label>
      <label class="editor-panel__section" data-editor-model-tools>
        <span class="editor-panel__label">Global image scale</span>
        <input class="editor-panel__range" type="range" min="0.65" max="1.45" step="0.01" data-editor-global-scale />
        <span class="editor-panel__copy" data-editor-global-scale-value></span>
      </label>
      <div class="editor-panel__section">
        <span class="editor-panel__label">Selected</span>
        <p class="editor-panel__copy" data-editor-selection></p>
      </div>
      <pre class="editor-panel__coords" data-editor-coords></pre>
      <div class="editor-panel__actions">
        <button class="editor-panel__button" type="button" data-editor-save ${import.meta.env.DEV ? '' : 'disabled'}>
          Save file
        </button>
        <button class="editor-panel__button" type="button" data-editor-apply-scale>Apply scale</button>
        <button class="editor-panel__button" type="button" data-editor-copy>Copy JSON</button>
        <button class="editor-panel__button" type="button" data-editor-reset>Reset</button>
      </div>
      <p class="editor-panel__status" data-editor-status aria-live="polite"></p>
    </aside>
  `;
}

function formatList(values?: string[]): string {
  return values?.length ? values.join(', ') : 'n/a';
}

function formatPricing(value?: string): string {
  return value ? `$${value}/token` : 'n/a';
}

function clampMarkerCoordinate(value: number): number {
  return Math.max(0.08, Math.min(0.92, value));
}

function getModelRelativeMarkerPosition(layout: ModelLayout): { x: number; y: number } {
  const inwardX = 0.5 - layout.x;
  const inwardY = 0.5 - layout.y;
  const distanceToCenter = Math.hypot(inwardX, inwardY);

  if (distanceToCenter === 0) {
    return {
      x: layout.x,
      y: clampMarkerCoordinate(layout.y - layout.width * markerOffsetScale),
    };
  }

  const offset = layout.width * markerOffsetScale;
  return {
    x: clampMarkerCoordinate(layout.x + (inwardX / distanceToCenter) * offset),
    y: clampMarkerCoordinate(layout.y + (inwardY / distanceToCenter) * offset),
  };
}

function parseWinnerModel(models: OpenRouterModel[]): {
  latestModel?: OpenRouterModel;
  modelKey?: ModelKey;
} {
  const latestModel = models[0];

  if (!latestModel?.id) {
    return {};
  }

  const provider = latestModel.id.split('/')[0] ?? '';
  return {
    latestModel,
    modelKey: providerMap[provider],
  };
}

function buildTooltipMarkup(model: OpenRouterModel): string {
  return `
    <strong class="winner-tooltip__title">${model.name ?? 'Latest model'}</strong>
    <span class="winner-tooltip__id">${model.id}</span>
    <dl class="winner-tooltip__grid">
      <div>
        <dt>Input</dt>
        <dd>${formatList(model.architecture?.input_modalities)}</dd>
      </div>
      <div>
        <dt>Output</dt>
        <dd>${formatList(model.architecture?.output_modalities)}</dd>
      </div>
      <div>
        <dt>Prompt</dt>
        <dd>${formatPricing(model.pricing?.prompt)}</dd>
      </div>
      <div>
        <dt>Completion</dt>
        <dd>${formatPricing(model.pricing?.completion)}</dd>
      </div>
    </dl>
  `;
}

function getModelCopyWidth(model: ModelKey, nodeWidth: number): number {
  if (model === 'chatgpt') {
    return Math.min(nodeWidth, 170);
  }

  if (model === 'deepseek') {
    return Math.min(nodeWidth, 178);
  }

  if (model === 'gemini' || model === 'claude') {
    return Math.min(nodeWidth, 190);
  }

  return Math.min(nodeWidth, 186);
}

function getModelCopyFontSize(model: ModelKey): number {
  return model === 'chatgpt' ? 19 : 20;
}

function wrapCanvasText(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let currentLine = '';

  words.forEach((word) => {
    const nextLine = currentLine ? `${currentLine} ${word}` : word;
    if (currentLine && context.measureText(nextLine).width > maxWidth) {
      lines.push(currentLine);
      currentLine = word;
      return;
    }

    currentLine = nextLine;
  });

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Unable to load ${src}`));
    image.src = src;
  });
}

async function loadModelImages(): Promise<LoadedModelImages> {
  const entries = await Promise.all(
    modelOrder.map(async (model) => [model, await loadImage(modelAnchors[model].assetPath)] as const),
  );

  return Object.fromEntries(entries) as LoadedModelImages;
}

function drawArrowHead(
  context: CanvasRenderingContext2D,
  end: Point,
  control: Point,
): void {
  const angle = Math.atan2(end.y - control.y, end.x - control.x);
  const size = 24;

  context.save();
  context.translate(end.x, end.y);
  context.rotate(angle);
  context.beginPath();
  context.moveTo(0, 0);
  context.lineTo(-size, -size * 0.42);
  context.bezierCurveTo(
    -size * 0.55,
    -size * 0.18,
    -size * 0.55,
    size * 0.18,
    -size,
    size * 0.42,
  );
  context.closePath();
  context.fillStyle = '#111111';
  context.fill();
  context.restore();
}

function drawArrowLayer(context: CanvasRenderingContext2D): void {
  context.save();
  context.scale(canvas.width / viewBoxSize, canvas.height / viewBoxSize);
  context.strokeStyle = '#111111';
  context.lineWidth = 12;
  context.lineCap = 'round';
  context.lineJoin = 'round';

  defaultArrowCurves.forEach((curve) => {
    context.beginPath();
    context.moveTo(curve.start.x, curve.start.y);
    context.bezierCurveTo(
      curve.control1.x,
      curve.control1.y,
      curve.control2.x,
      curve.control2.y,
      curve.end.x,
      curve.end.y,
    );
    context.stroke();
    drawArrowHead(context, curve.end, curve.control2);
  });

  context.restore();
}

function measureModelCopy(
  context: CanvasRenderingContext2D,
  model: ModelKey,
  nodeWidth: number,
): { fontSize: number; lineHeight: number; lines: string[]; width: number; height: number } {
  const fontSize = getModelCopyFontSize(model);
  const lineHeight = fontSize * 1.08;
  const width = getModelCopyWidth(model, nodeWidth);
  context.font = `800 ${fontSize}px Arial, Helvetica, sans-serif`;
  const lines = wrapCanvasText(context, sharedSubtitle, width);

  return {
    fontSize,
    lineHeight,
    lines,
    width,
    height: lines.length * lineHeight,
  };
}

function drawModelNode(
  context: CanvasRenderingContext2D,
  model: ModelKey,
  image: HTMLImageElement,
): void {
  const layout = defaultModelLayout[model];
  const nodeWidth = layout.width * canvas.width;
  const imageHeight = nodeWidth * (image.naturalHeight / image.naturalWidth);
  const copy = measureModelCopy(context, model, nodeWidth);
  const nodeX = layout.x * canvas.width;
  const nodeY = layout.y * canvas.height;
  const nodeHeight = imageHeight + modelCopyGap + copy.height;
  const nodeTop = nodeY - nodeHeight / 2;
  const imageLeft = nodeX - nodeWidth / 2;
  const copyTop = nodeTop + imageHeight + modelCopyGap + modelCopyOffsetY;

  context.drawImage(image, imageLeft, nodeTop, nodeWidth, imageHeight);

  context.save();
  context.fillStyle = '#111111';
  context.font = `800 ${copy.fontSize}px Arial, Helvetica, sans-serif`;
  context.textAlign = 'center';
  context.textBaseline = 'top';
  copy.lines.forEach((line, index) => {
    context.fillText(line, nodeX, copyTop + index * copy.lineHeight, copy.width);
  });
  context.restore();
}

function drawMarker(context: CanvasRenderingContext2D, modelKey: ModelKey): void {
  const markerPosition = getModelRelativeMarkerPosition(modelAnchors[modelKey]);
  const x = markerPosition.x * canvas.width;
  const y = markerPosition.y * canvas.height;
  const fontSize = 43;
  const lineHeight = fontSize * 0.92;
  const lines = ["You're", 'here*'];

  context.save();
  context.font = `800 ${fontSize}px Arial, Helvetica, sans-serif`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.lineJoin = 'round';
  context.fillStyle = '#ef3b2d';
  context.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  context.lineWidth = 2;
  lines.forEach((line, index) => {
    const lineY = y + (index - (lines.length - 1) / 2) * lineHeight;
    context.strokeText(line, x, lineY);
    context.fillText(line, x, lineY);
  });
  context.restore();
}

/**
 * Classic 5-model grid export. Retained for the classic meme path but no
 * longer reachable from the download button — the arc view export
 * (renderArcPngBlob) replaced it.
 */
export async function renderMemePngBlob(winnerModelKey?: ModelKey): Promise<Blob> {
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = canvas.width;
  exportCanvas.height = canvas.height;
  const context = exportCanvas.getContext('2d');

  if (!context) {
    throw new Error('Canvas export is not supported.');
  }

  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  drawArrowLayer(context);

  const images = await loadModelImages();
  modelOrder.forEach((model) => {
    drawModelNode(context, model, images[model]);
  });

  if (winnerModelKey) {
    drawMarker(context, winnerModelKey);
  }

  return new Promise((resolve, reject) => {
    exportCanvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Unable to prepare image.'));
        return;
      }

      resolve(blob);
    }, 'image/png');
  });
}

const arcWinnerScale = 1.3;

function drawArcMarker(context: CanvasRenderingContext2D, position: ArcPosition): void {
  const markerPosition = getArcMarkerPosition(position);
  const x = markerPosition.x * arcStage.width;
  const y = markerPosition.y * arcStage.height;
  const fontSize = 58;
  const lineHeight = fontSize * 0.92;
  const lines = ["You're", 'here*'];

  context.save();
  context.translate(x, y);
  context.rotate((-8 * Math.PI) / 180);
  context.font = `800 ${fontSize}px Arial, Helvetica, sans-serif`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.lineJoin = 'round';
  context.fillStyle = '#ef3b2d';
  context.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  context.lineWidth = 3;
  lines.forEach((line, index) => {
    const lineY = (index - (lines.length - 1) / 2) * lineHeight;
    context.strokeText(line, 0, lineY);
    context.fillText(line, 0, lineY);
  });
  context.restore();
}

function drawArcProviderTile(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  label: string,
  position: ArcPosition,
  isWinner: boolean,
): void {
  const tileSize = position.width * arcStage.width * (isWinner ? arcWinnerScale : 1);
  const x = position.x * arcStage.width;
  const y = position.y * arcStage.height;
  const tileLeft = x - tileSize / 2;
  const tileTop = y - tileSize / 2;
  const radius = tileSize * 0.22;

  context.save();
  context.beginPath();
  context.roundRect(tileLeft, tileTop, tileSize, tileSize, radius);
  context.fillStyle = '#ffffff';
  context.fill();
  context.strokeStyle = isWinner ? '#0a0a0a' : '#e5e5e5';
  context.lineWidth = isWinner ? 4 : 2;
  context.stroke();

  const contentSize = tileSize * 0.72;
  const scale = Math.min(contentSize / image.naturalWidth, contentSize / image.naturalHeight);
  const drawWidth = image.naturalWidth * scale;
  const drawHeight = image.naturalHeight * scale;
  context.drawImage(image, x - drawWidth / 2, y - drawHeight / 2, drawWidth, drawHeight);
  context.restore();

  context.save();
  context.textAlign = 'center';
  context.textBaseline = 'top';
  const labelFontSize = isWinner ? 26 : 21;
  context.fillStyle = isWinner ? '#0a0a0a' : '#737373';
  context.font = `${isWinner ? 700 : 600} ${labelFontSize}px Arial, Helvetica, sans-serif`;
  context.fillText(label, x, y + tileSize / 2 + 12);
  context.restore();
}

function drawArcHeadline(context: CanvasRenderingContext2D): void {
  context.save();
  context.textAlign = 'center';
  context.textBaseline = 'top';
  context.fillStyle = '#111111';
  context.font = `800 40px Arial, Helvetica, sans-serif`;
  context.fillText(sharedSubtitle, arcStage.width / 2, arcStage.height * 0.05);
  context.restore();
}

async function renderArcPngBlob(
  roster: Provider[],
  winnerProviderId?: ProviderId,
): Promise<Blob> {
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = arcStage.width;
  exportCanvas.height = arcStage.height;
  const context = exportCanvas.getContext('2d');

  if (!context) {
    throw new Error('Canvas export is not supported.');
  }

  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, arcStage.width, arcStage.height);
  drawArcHeadline(context);

  context.save();
  context.strokeStyle = '#d4d4d4';
  context.lineWidth = 5;
  context.lineCap = 'round';
  context.setLineDash([2, 24]);
  context.beginPath();
  context.moveTo(arcStart.x * arcStage.width, arcStart.y * arcStage.height);
  context.quadraticCurveTo(
    arcControl.x * arcStage.width,
    arcControl.y * arcStage.height,
    arcEnd.x * arcStage.width,
    arcEnd.y * arcStage.height,
  );
  context.stroke();
  context.restore();

  const positions = computeArcPositions(roster.length);
  const images = await Promise.all(roster.map((provider) => loadImage(provider.assetPath)));
  let winnerPosition: ArcPosition | undefined;

  roster.forEach((provider, index) => {
    const isWinner = provider.id === winnerProviderId;
    if (isWinner) {
      winnerPosition = positions[index];
      return;
    }
    drawArcProviderTile(context, images[index], provider.label, positions[index], false);
  });

  const winnerIndex = roster.findIndex((provider) => provider.id === winnerProviderId);
  if (winnerIndex >= 0 && winnerPosition) {
    drawArcProviderTile(
      context,
      images[winnerIndex],
      roster[winnerIndex].label,
      winnerPosition,
      true,
    );
    drawArcMarker(context, winnerPosition);
  }

  return new Promise((resolve, reject) => {
    exportCanvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Unable to prepare image.'));
        return;
      }

      resolve(blob);
    }, 'image/png');
  });
}

function downloadBlob(blob: Blob, filename: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}

/**
 * Classic ModelKey-based export lookup. Retained alongside renderMemePngBlob;
 * the arc download path resolves winners by provider id instead.
 */
export function getWinnerModelKeyForExport(root: HTMLDivElement): ModelKey | undefined {
  const memeCanvas = root.querySelector<HTMLElement>('[data-meme-canvas]');
  const winnerModelKey = memeCanvas?.dataset.winnerModelKey;

  return winnerModelKey && winnerModelKey in modelAnchors ? (winnerModelKey as ModelKey) : undefined;
}

function resetWinnerState(
  marker: HTMLElement,
  tooltip: HTMLElement,
  nodes: HTMLElement[],
  memeCanvas?: HTMLElement | null,
): void {
  memeCanvas?.removeAttribute('data-winner-model-key');
  marker.hidden = true;
  tooltip.hidden = true;
  tooltip.classList.remove('winner-tooltip--visible');
  tooltip.removeAttribute('data-align');
  tooltip.innerHTML = '';
  nodes.forEach((node) => {
    node.classList.remove('model-node--active', 'model-node--focused');
    node.tabIndex = -1;
    node.setAttribute('aria-disabled', 'true');
  });
}

async function hydrateWinner(
  root: HTMLDivElement,
  sort: SortOption,
  cleanupPreviousWinner?: WinnerCleanup,
  signal?: AbortSignal,
): Promise<WinnerCleanup | undefined> {
  const marker = root.querySelector<HTMLElement>('[data-marker]');
  const tooltip = root.querySelector<HTMLElement>('[data-tooltip]');
  const memeCanvas = root.querySelector<HTMLElement>('[data-meme-canvas]');
  const liveStatus = root.querySelector<HTMLElement>('[data-live-status]');
  const sortStatus = root.querySelector<HTMLElement>('[data-sort-status]');
  const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-model-key]'));

  if (!marker || !tooltip || !liveStatus) {
    return;
  }

  cleanupPreviousWinner?.();
  resetWinnerState(marker, tooltip, nodes, memeCanvas);
  liveStatus.textContent = 'Fetching the latest model.';
  if (sortStatus) {
    sortStatus.textContent = `Fetching ${sort}.`;
  }

  try {
    const response = await fetch(buildModelsUrl(sort), { signal });
    if (!response.ok) {
      throw new Error(`OpenRouter request failed with ${response.status}`);
    }

    const payload = (await response.json()) as { data?: OpenRouterModel[] };
    if (signal?.aborted) {
      return;
    }

    const { latestModel, modelKey } = parseWinnerModel(payload.data ?? []);

    if (!latestModel) {
      liveStatus.textContent = 'No latest model was returned.';
      if (sortStatus) {
        sortStatus.textContent = 'No model returned.';
      }
      return;
    }

    if (!modelKey) {
      liveStatus.textContent = `${latestModel.id} is not represented by a local model image yet.`;
      if (sortStatus) {
        sortStatus.textContent = 'Top model is not represented yet.';
      }
      return;
    }

    const activeAnchor = modelAnchors[modelKey];
    const activeNode = root.querySelector<HTMLElement>(`[data-model-key="${modelKey}"]`);

    if (!activeNode) {
      return;
    }

    nodes.forEach((node) => {
      const isActive = node === activeNode;
      node.classList.toggle('model-node--active', isActive);
      node.tabIndex = isActive ? 0 : -1;
      node.setAttribute('aria-disabled', isActive ? 'false' : 'true');
    });

    marker.hidden = false;
    memeCanvas?.setAttribute('data-winner-model-key', modelKey);
    const markerPosition = getModelRelativeMarkerPosition(activeAnchor);
    marker.style.setProperty('--x', pct(markerPosition.x));
    marker.style.setProperty('--y', pct(markerPosition.y));

    tooltip.innerHTML = buildTooltipMarkup(latestModel);
    tooltip.style.setProperty('--x', pct(activeAnchor.tooltipX));
    tooltip.style.setProperty('--y', pct(activeAnchor.tooltipY));
    tooltip.dataset.align = activeAnchor.tooltipAlign;

    const showTooltip = (): void => {
      tooltip.hidden = false;
      requestAnimationFrame(() => {
        tooltip.classList.add('winner-tooltip--visible');
      });
      activeNode.classList.add('model-node--focused');
    };

    const hideTooltip = (): void => {
      tooltip.classList.remove('winner-tooltip--visible');
      activeNode.classList.remove('model-node--focused');
    };

    activeNode.addEventListener('pointerenter', showTooltip);
    activeNode.addEventListener('pointerleave', hideTooltip);
    activeNode.addEventListener('focus', showTooltip);
    activeNode.addEventListener('blur', hideTooltip);

    liveStatus.textContent = `${latestModel.name ?? latestModel.id} is the current hype king.`;
    if (sortStatus) {
      sortStatus.textContent = `Winner: ${latestModel.name ?? latestModel.id}`;
    }

    return () => {
      activeNode.removeEventListener('pointerenter', showTooltip);
      activeNode.removeEventListener('pointerleave', hideTooltip);
      activeNode.removeEventListener('focus', showTooltip);
      activeNode.removeEventListener('blur', hideTooltip);
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return;
    }

    resetWinnerState(marker, tooltip, nodes, memeCanvas);
    liveStatus.textContent =
      error instanceof Error ? error.message : 'Unable to fetch the latest model.';
    if (sortStatus) {
      sortStatus.textContent = 'Unable to fetch latest model.';
    }
  }
}

function toSvgPoint(svg: SVGSVGElement, clientX: number, clientY: number): Point {
  const rect = svg.getBoundingClientRect();
  return {
    x: clampCoordinate(((clientX - rect.left) / rect.width) * viewBoxSize),
    y: clampCoordinate(((clientY - rect.top) / rect.height) * viewBoxSize),
  };
}

function findCurve(state: EditorState, arrowId: string): ArrowCurve | undefined {
  return state.curves.find((curve) => curve.id === arrowId);
}

function updateCurvePoint(
  state: EditorState,
  arrowId: string,
  pointKey: ArrowPointKey,
  nextPoint: Point,
): void {
  const curve = findCurve(state, arrowId);
  if (!curve) {
    return;
  }

  curve[pointKey] = {
    x: clampCoordinate(nextPoint.x),
    y: clampCoordinate(nextPoint.y),
  };
}

function setupLayoutEditor(root: HTMLDivElement): void {
  const svg = root.querySelector<SVGSVGElement>('.arrow-layer');
  const editorLayer = root.querySelector<SVGGElement>('[data-editor-layer]');
  const modeSelect = root.querySelector<HTMLSelectElement>('[data-editor-mode]');
  const arrowSelect = root.querySelector<HTMLSelectElement>('[data-editor-arrow-select]');
  const modelSelect = root.querySelector<HTMLSelectElement>('[data-editor-model-select]');
  const globalScale = root.querySelector<HTMLInputElement>('[data-editor-global-scale]');
  const globalScaleValue = root.querySelector<HTMLElement>('[data-editor-global-scale-value]');
  const modelWidth = root.querySelector<HTMLInputElement>('[data-editor-model-width]');
  const selection = root.querySelector<HTMLElement>('[data-editor-selection]');
  const coords = root.querySelector<HTMLElement>('[data-editor-coords]');
  const status = root.querySelector<HTMLElement>('[data-editor-status]');
  const saveButton = root.querySelector<HTMLButtonElement>('[data-editor-save]');
  const applyScaleButton = root.querySelector<HTMLButtonElement>('[data-editor-apply-scale]');
  const copyButton = root.querySelector<HTMLButtonElement>('[data-editor-copy]');
  const resetButton = root.querySelector<HTMLButtonElement>('[data-editor-reset]');

  if (
    !svg ||
    !editorLayer ||
    !modeSelect ||
    !arrowSelect ||
    !modelSelect ||
    !globalScale ||
    !globalScaleValue ||
    !modelWidth ||
    !selection ||
    !coords ||
    !status ||
    !saveButton ||
    !applyScaleButton ||
    !copyButton ||
    !resetButton
  ) {
    return;
  }

  const svgElement = svg;
  const editorLayerElement = editorLayer;
  const modeSelectElement = modeSelect;
  const arrowSelectElement = arrowSelect;
  const modelSelectElement = modelSelect;
  const globalScaleElement = globalScale;
  const globalScaleValueElement = globalScaleValue;
  const modelWidthElement = modelWidth;
  const selectionElement = selection;
  const coordsElement = coords;
  const statusElement = status;
  const saveButtonElement = saveButton;
  const applyScaleButtonElement = applyScaleButton;
  const copyButtonElement = copyButton;
  const resetButtonElement = resetButton;

  const initialCurves = cloneArrowCurves(defaultArrowCurves);
  const initialModelLayout = cloneModelLayout(defaultModelLayout);
  const state: EditorState = {
    mode: 'arrows',
    curves: cloneArrowCurves(initialCurves),
    globalScale: 1,
    modelLayout: cloneModelLayout(initialModelLayout),
    selectedArrowId: initialCurves[0]?.id ?? '',
    selectedPointKey: 'control1',
    selectedModelKey: modelOrder[0],
  };

  function setStatus(message: string): void {
    statusElement.textContent = message;
  }

  function updateArrowElements(): void {
    state.curves.forEach((curve) => {
      const path = root.querySelector<SVGPathElement>(`[data-arrow-path="${curve.id}"]`);
      path?.setAttribute('d', buildArrowPath(curve));
    });
  }

  function updateModelElements(): void {
    modelOrder.forEach((model) => {
      const node = root.querySelector<HTMLElement>(`[data-model-key="${model}"]`);
      const layout = state.modelLayout[model];
      node?.style.setProperty('--x', pct(layout.x));
      node?.style.setProperty('--y', pct(layout.y));
      node?.style.setProperty('--w', pct(layout.width * state.globalScale));
    });
  }

  function updateMarkerElement(): void {
    const activeModel = root.querySelector<HTMLElement>('.model-node--active');
    const marker = root.querySelector<HTMLElement>('[data-marker]');
    const modelKey = activeModel?.dataset.modelKey as ModelKey | undefined;
    if (!marker || !modelKey) {
      return;
    }

    const layout = state.modelLayout[modelKey];
    const markerPosition = getModelRelativeMarkerPosition({
      ...layout,
      width: layout.width * state.globalScale,
    });
    marker.style.setProperty('--x', pct(markerPosition.x));
    marker.style.setProperty('--y', pct(markerPosition.y));
  }

  function setModelLayout(model: ModelKey, layout: Partial<ModelLayout>): void {
    const current = state.modelLayout[model];
    state.modelLayout[model] = {
      x: layout.x === undefined ? current.x : clampUnit(layout.x),
      y: layout.y === undefined ? current.y : clampUnit(layout.y),
      width: layout.width === undefined ? current.width : clampModelWidth(layout.width),
    };
    updateModelElements();
    updateMarkerElement();
  }

  function setGlobalScale(value: number): void {
    state.globalScale = clampGlobalScale(value);
    updateModelElements();
    updateMarkerElement();
  }

  function applyGlobalScale(): void {
    if (state.globalScale === 1) {
      setStatus('Global image scale is already applied.');
      return;
    }

    modelOrder.forEach((model) => {
      const current = state.modelLayout[model];
      state.modelLayout[model] = {
        ...current,
        width: clampModelWidth(current.width * state.globalScale),
      };
    });
    state.globalScale = 1;
    renderEditorLayer();
    setStatus('Applied global image scale to model widths.');
  }

  function renderEditorLayer(): void {
    editorLayerElement.innerHTML =
      state.mode === 'arrows'
        ? state.curves
            .map((curve) => {
              const isSelectedCurve = curve.id === state.selectedArrowId;
              return `
                <g class="editor-curve${isSelectedCurve ? ' editor-curve--selected' : ''}" data-editor-arrow="${curve.id}">
                  <line class="editor-guide" x1="${curve.start.x}" y1="${curve.start.y}" x2="${curve.control1.x}" y2="${curve.control1.y}" />
                  <line class="editor-guide" x1="${curve.end.x}" y1="${curve.end.y}" x2="${curve.control2.x}" y2="${curve.control2.y}" />
                  ${arrowPointKeys
                    .map((pointKey) => {
                      const point = curve[pointKey];
                      const isSelectedHandle =
                        isSelectedCurve && pointKey === state.selectedPointKey;
                      const modifierClass = pointKey.startsWith('control')
                        ? ' editor-handle--control'
                        : ' editor-handle--anchor';
                      return `
                        <circle
                          class="editor-handle${modifierClass}${isSelectedHandle ? ' editor-handle--active' : ''}"
                          data-arrow-id="${curve.id}"
                          data-point-key="${pointKey}"
                          cx="${point.x}"
                          cy="${point.y}"
                          r="${pointKey.startsWith('control') ? 14 : 12}"
                          tabindex="0"
                        />
                      `;
                    })
                    .join('')}
                </g>
              `;
            })
            .join('')
        : modelOrder
            .map((model) => {
              const layout = state.modelLayout[model];
              const x = layout.x * viewBoxSize;
              const y = layout.y * viewBoxSize;
              const width = layout.width * state.globalScale * viewBoxSize;
              const height = width * 0.82;
              const isSelected = model === state.selectedModelKey;
              return `
                <g class="editor-model${isSelected ? ' editor-model--selected' : ''}" data-editor-model="${model}">
                  <rect
                    class="editor-model-box"
                    x="${(x - width / 2).toFixed(1)}"
                    y="${(y - height / 2).toFixed(1)}"
                    width="${width.toFixed(1)}"
                    height="${height.toFixed(1)}"
                  />
                  <circle
                    class="editor-model-handle${isSelected ? ' editor-model-handle--active' : ''}"
                    data-model-drag-key="${model}"
                    cx="${x.toFixed(1)}"
                    cy="${y.toFixed(1)}"
                    r="18"
                    tabindex="0"
                  />
                </g>
              `;
            })
            .join('');

    updateArrowElements();
    updateModelElements();
    updateMarkerElement();
    modeSelectElement.value = state.mode;
    arrowSelectElement.value = state.selectedArrowId;
    modelSelectElement.value = state.selectedModelKey;
    globalScaleElement.value = String(state.globalScale);
    globalScaleValueElement.textContent = `${Math.round(state.globalScale * 100)}% preview`;
    modelWidthElement.value = String(state.modelLayout[state.selectedModelKey].width);
    root
      .querySelectorAll<HTMLElement>('[data-editor-model-tools]')
      .forEach((tool) => {
        tool.hidden = state.mode !== 'models';
      });

    const selectedCurve = findCurve(state, state.selectedArrowId);
    const selectedPoint = selectedCurve?.[state.selectedPointKey];
    const selectedLayout = state.modelLayout[state.selectedModelKey];
    selectionElement.textContent =
      state.mode === 'arrows'
        ? `${state.selectedArrowId} / ${state.selectedPointKey}`
        : `${state.selectedModelKey} group`;
    coordsElement.textContent =
      state.mode === 'arrows'
        ? selectedCurve
          ? arrowPointKeys
              .map((pointKey) => {
                const point = selectedCurve[pointKey];
                const marker = pointKey === state.selectedPointKey ? '>' : ' ';
                return `${marker} ${pointKey}: x=${point.x}, y=${point.y}`;
              })
              .join('\n')
          : 'No arrow selected.'
        : modelLayoutKeys
            .map((key) => `${key}: ${selectedLayout[key].toFixed(4)}`)
            .concat(`effective width: ${(selectedLayout.width * state.globalScale).toFixed(4)}`)
            .join('\n');

    if (state.mode === 'arrows' && !selectedPoint) {
      setStatus('Select a handle to start editing.');
    }
  }

  function selectHandle(arrowId: string, pointKey: ArrowPointKey): void {
    state.selectedArrowId = arrowId;
    state.selectedPointKey = pointKey;
    renderEditorLayer();
  }

  function selectModel(model: ModelKey): void {
    state.selectedModelKey = model;
    state.mode = 'models';
    renderEditorLayer();
  }

  function updateDraggedHandle(clientX: number, clientY: number): void {
    if (!state.draggingArrowId || !state.draggingPointKey) {
      return;
    }

    updateCurvePoint(
      state,
      state.draggingArrowId,
      state.draggingPointKey,
      toSvgPoint(svgElement, clientX, clientY),
    );
    renderEditorLayer();
  }

  function updateDraggedModel(clientX: number, clientY: number): void {
    if (!state.draggingModelKey) {
      return;
    }

    const point = toSvgPoint(svgElement, clientX, clientY);
    setModelLayout(state.draggingModelKey, {
      x: point.x / viewBoxSize,
      y: point.y / viewBoxSize,
    });
    renderEditorLayer();
  }

  modeSelectElement.addEventListener('change', () => {
    state.mode = modeSelectElement.value === 'models' ? 'models' : 'arrows';
    renderEditorLayer();
    setStatus(`Switched to ${state.mode} mode.`);
  });

  arrowSelectElement.addEventListener('change', () => {
    state.mode = 'arrows';
    state.selectedArrowId = arrowSelectElement.value;
    renderEditorLayer();
    setStatus(`Selected ${state.selectedArrowId}.`);
  });

  modelSelectElement.addEventListener('change', () => {
    selectModel(modelSelectElement.value as ModelKey);
    setStatus(`Selected ${state.selectedModelKey}.`);
  });

  modelWidthElement.addEventListener('input', () => {
    setModelLayout(state.selectedModelKey, {
      width: Number(modelWidthElement.value),
    });
    renderEditorLayer();
    setStatus(`Resized ${state.selectedModelKey}.`);
  });

  globalScaleElement.addEventListener('input', () => {
    setGlobalScale(Number(globalScaleElement.value));
    renderEditorLayer();
    setStatus(`Previewing all model images at ${Math.round(state.globalScale * 100)}%.`);
  });

  applyScaleButtonElement.addEventListener('click', () => {
    applyGlobalScale();
  });

  editorLayerElement.addEventListener('pointerdown', (event) => {
    const modelHandle = (event.target as Element).closest<SVGCircleElement>(
      '[data-model-drag-key]',
    );
    if (modelHandle) {
      const model = modelHandle.dataset.modelDragKey as ModelKey | undefined;
      if (!model) {
        return;
      }

      event.preventDefault();
      state.draggingModelKey = model;
      selectModel(model);
      updateDraggedModel(event.clientX, event.clientY);
      modelHandle.setPointerCapture(event.pointerId);
      return;
    }

    const handle = (event.target as Element).closest<SVGCircleElement>('[data-point-key]');
    if (!handle) {
      return;
    }

    const arrowId = handle.dataset.arrowId;
    const pointKey = handle.dataset.pointKey as ArrowPointKey | undefined;
    if (!arrowId || !pointKey) {
      return;
    }

    event.preventDefault();
    state.mode = 'arrows';
    state.draggingArrowId = arrowId;
    state.draggingPointKey = pointKey;
    selectHandle(arrowId, pointKey);
    updateDraggedHandle(event.clientX, event.clientY);
    handle.setPointerCapture(event.pointerId);
  });

  editorLayerElement.addEventListener('pointermove', (event) => {
    if (state.draggingModelKey) {
      event.preventDefault();
      updateDraggedModel(event.clientX, event.clientY);
      return;
    }

    if (!state.draggingArrowId || !state.draggingPointKey) {
      return;
    }

    event.preventDefault();
    updateDraggedHandle(event.clientX, event.clientY);
  });

  editorLayerElement.addEventListener('pointerup', () => {
    if (state.draggingModelKey) {
      setStatus(`Moved ${state.draggingModelKey}.`);
      state.draggingModelKey = undefined;
      return;
    }

    if (!state.draggingArrowId || !state.draggingPointKey) {
      return;
    }

    setStatus(`Moved ${state.draggingArrowId} ${state.draggingPointKey}.`);
    state.draggingArrowId = undefined;
    state.draggingPointKey = undefined;
  });

  editorLayerElement.addEventListener('click', (event) => {
    const modelHandle = (event.target as Element).closest<SVGCircleElement>(
      '[data-model-drag-key]',
    );
    if (modelHandle) {
      const model = modelHandle.dataset.modelDragKey as ModelKey | undefined;
      if (model) {
        selectModel(model);
      }
      return;
    }

    const handle = (event.target as Element).closest<SVGCircleElement>('[data-point-key]');
    if (!handle) {
      return;
    }

    const arrowId = handle.dataset.arrowId;
    const pointKey = handle.dataset.pointKey as ArrowPointKey | undefined;
    if (!arrowId || !pointKey) {
      return;
    }

    selectHandle(arrowId, pointKey);
  });

  window.addEventListener('keydown', (event) => {
    if (!root.isConnected) {
      return;
    }

    const activeTag = document.activeElement?.tagName;
    if (activeTag === 'SELECT' || activeTag === 'BUTTON') {
      return;
    }

    const step = event.shiftKey ? 10 : 1;
    const delta =
      event.key === 'ArrowUp'
        ? { x: 0, y: -step }
        : event.key === 'ArrowDown'
          ? { x: 0, y: step }
          : event.key === 'ArrowLeft'
            ? { x: -step, y: 0 }
            : event.key === 'ArrowRight'
              ? { x: step, y: 0 }
              : undefined;

    if (!delta) {
      return;
    }

    const curve = findCurve(state, state.selectedArrowId);
    event.preventDefault();
    if (state.mode === 'models') {
      const layout = state.modelLayout[state.selectedModelKey];
      setModelLayout(state.selectedModelKey, {
        x: layout.x + delta.x / viewBoxSize,
        y: layout.y + delta.y / viewBoxSize,
      });
      renderEditorLayer();
      setStatus(`Nudged ${state.selectedModelKey}.`);
      return;
    }

    if (!curve) {
      return;
    }

    updateCurvePoint(state, curve.id, state.selectedPointKey, {
      x: curve[state.selectedPointKey].x + delta.x,
      y: curve[state.selectedPointKey].y + delta.y,
    });
    renderEditorLayer();
    setStatus(`Nudged ${curve.id} ${state.selectedPointKey}.`);
  });

  copyButtonElement.addEventListener('click', async () => {
    const json = `${JSON.stringify(
      {
        curves: state.curves,
        modelLayout: state.modelLayout,
      },
      null,
      2,
    )}\n`;

    try {
      await navigator.clipboard.writeText(json);
      setStatus('Copied arrow JSON to clipboard.');
    } catch {
      setStatus('Clipboard write failed.');
    }
  });

  resetButtonElement.addEventListener('click', () => {
    state.curves = cloneArrowCurves(initialCurves);
    state.globalScale = 1;
    state.modelLayout = cloneModelLayout(initialModelLayout);
    state.selectedArrowId = state.curves[0]?.id ?? '';
    state.selectedPointKey = 'control1';
    state.selectedModelKey = modelOrder[0];
    renderEditorLayer();
    setStatus('Reset editor state to file values.');
  });

  saveButtonElement.addEventListener('click', async () => {
    if (!import.meta.env.DEV) {
      setStatus('Direct save is only available in local dev.');
      return;
    }

    saveButtonElement.disabled = true;
    setStatus('Saving layout config...');

    try {
      const response = await fetch(editorSaveEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          curves: state.curves,
          modelLayout: state.modelLayout,
        }),
      });

      const payload = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !payload.ok) {
        throw new Error(payload.error ?? 'Save failed.');
      }

      setStatus('Saved arrow and model layout JSON.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Save failed.');
    } finally {
      saveButtonElement.disabled = !import.meta.env.DEV;
    }
  });

  renderEditorLayer();
  setStatus(
    import.meta.env.DEV
      ? 'Editor ready. Save writes layout JSON files.'
      : 'Editor ready. Save is disabled outside local dev.',
  );
}

function renderClassicEditorApp(root: HTMLDivElement, selectedSort: SortOption): void {
  root.innerHTML = `
    <main class="page-shell page-shell--editor">
      <section class="meme-stage" aria-label="Powerful Model Meme Tracker">
        <div class="meme-canvas meme-canvas--editor" data-meme-canvas style="--canvas-width:${canvas.width}; --canvas-height:${canvas.height};">
          <svg class="arrow-layer" viewBox="0 0 1000 1000" aria-hidden="true" focusable="false">
            <defs>
              <marker
                id="arrowhead"
                viewBox="0 0 24 24"
                markerWidth="4.8"
                markerHeight="4.8"
                refX="18"
                refY="12"
                orient="auto"
                markerUnits="strokeWidth"
              >
                <path
                  d="M 3 3 L 22 12 L 3 21 C 8 15.5 8 8.5 3 3 Z"
                  fill="#111111"
                />
              </marker>
            </defs>
            ${createArrowMarkup(defaultArrowCurves)}
            <g class="editor-layer" data-editor-layer></g>
          </svg>
          ${modelOrder.map((model) => createModelMarkup(model)).join('')}
          <div
            class="marker"
            aria-label="Current most powerful model marker"
            data-marker
            hidden
          >
            <span>You&rsquo;re</span>
            <span>here</span>
          </div>
          <aside class="winner-tooltip" data-tooltip hidden></aside>
        </div>
        <p class="sr-only" aria-live="polite" data-live-status></p>
      </section>
      ${createEditorPanelMarkup(defaultArrowCurves)}
    </main>
  `;

  setupLayoutEditor(root);

  let cleanupWinner: WinnerCleanup | undefined;
  let activeController: AbortController | undefined;
  let requestId = 0;

  const refreshWinner = (sort: SortOption): void => {
    const currentRequestId = ++requestId;
    activeController?.abort();
    activeController = new AbortController();
    const controller = activeController;

    void hydrateWinner(root, sort, cleanupWinner, controller.signal).then((nextCleanup) => {
      if (currentRequestId !== requestId || controller.signal.aborted) {
        nextCleanup?.();
        return;
      }
      cleanupWinner = nextCleanup;
    });
  };

  refreshWinner(selectedSort);
}

function renderArcApp(root: HTMLDivElement, selectedSort: SortOption): void {
  const initialView = getSelectedView();
  syncViewQuery(initialView);

  root.innerHTML = `
    <main class="page-shell page-shell--arc">
      <header class="app-header">
        <h1 class="app-header__title">Powerful Model Meme Tracker</h1>
        ${createViewTabsMarkup(initialView)}
      </header>
      <div class="provider-chips" role="group" aria-label="Providers" data-provider-chips></div>
      <section class="meme-stage" aria-label="Powerful Model Meme Tracker">
        <div class="meme-canvas meme-canvas--arc" data-meme-canvas style="--canvas-width:${arcStage.width}; --canvas-height:${arcStage.height};">
          <svg class="arc-baseline-layer" viewBox="0 0 ${viewBoxSize} ${viewBoxSize}" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <path class="arc-baseline" d="${buildArcBaselinePath(viewBoxSize)}" />
          </svg>
          <p class="arc-headline">${sharedSubtitle}</p>
          <div class="arc-nodes" data-arc-nodes></div>
          <div
            class="marker"
            aria-label="Current most powerful model marker"
            data-marker
            hidden
          >
            <span>You&rsquo;re</span>
            <span>here*</span>
          </div>
          <aside class="winner-tooltip" data-tooltip hidden></aside>
        </div>
        <p class="sr-only" aria-live="polite" data-live-status></p>
      </section>
      ${createSortControlMarkup(selectedSort)}
    </main>
  `;

  const memeCanvas = root.querySelector<HTMLElement>('[data-meme-canvas]');
  const nodesLayer = root.querySelector<HTMLElement>('[data-arc-nodes]');
  const chipsContainer = root.querySelector<HTMLElement>('[data-provider-chips]');
  const marker = root.querySelector<HTMLElement>('[data-marker]');
  const tooltip = root.querySelector<HTMLElement>('[data-tooltip]');
  const liveStatus = root.querySelector<HTMLElement>('[data-live-status]');
  const sortStatus = root.querySelector<HTMLElement>('[data-sort-status]');
  const sortSelect = root.querySelector<HTMLSelectElement>('[data-sort-select]');
  const downloadButton = root.querySelector<HTMLButtonElement>('[data-download-meme]');
  const tabButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-view-tab]'));

  if (!memeCanvas || !nodesLayer || !chipsContainer || !marker || !tooltip || !liveStatus) {
    return;
  }

  let view = initialView;
  let currentSort = selectedSort;
  const disabledProviders = new Set<ProviderId>();
  let rankedModels: OpenRouterModel[] = [];
  let fetching = false;
  let fetchError: string | undefined;
  let cleanupWinner: WinnerCleanup | undefined;
  let activeController: AbortController | undefined;
  let requestId = 0;

  const getRoster = (): Provider[] =>
    providersForView(view).filter((provider) => !disabledProviders.has(provider.id));

  const setStatuses = (live: string, sort: string): void => {
    liveStatus.textContent = live;
    if (sortStatus) {
      sortStatus.textContent = sort;
    }
  };

  const renderChips = (): void => {
    chipsContainer.innerHTML = createProviderChipsMarkup(view, disabledProviders);
  };

  const updateTabs = (): void => {
    tabButtons.forEach((button) => {
      const isActive = button.dataset.viewTab === view;
      button.classList.toggle('view-tabs__tab--active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });
  };

  const renderArc = (): void => {
    cleanupWinner?.();
    cleanupWinner = undefined;

    const roster = getRoster();
    const winner = selectArcWinner(roster, rankedModels);
    const positions = computeArcPositions(roster.length);

    nodesLayer.innerHTML = roster
      .map((provider, index) =>
        createArcNodeMarkup(
          provider,
          positions[index],
          index,
          provider.id === winner?.provider.id,
          Boolean(winner?.model),
        ),
      )
      .join('');

    tooltip.hidden = true;
    tooltip.classList.remove('winner-tooltip--visible');
    tooltip.removeAttribute('data-align');
    tooltip.innerHTML = '';

    if (!winner) {
      marker.hidden = true;
      memeCanvas.removeAttribute('data-winner-provider-id');
      setStatuses(
        'All providers are hidden. Turn a provider chip back on to place the marker.',
        'No providers selected.',
      );
      return;
    }

    const winnerIndex = roster.findIndex((provider) => provider.id === winner.provider.id);
    const winnerPosition = positions[winnerIndex];
    const markerPosition = getArcMarkerPosition(winnerPosition);

    marker.hidden = false;
    marker.style.setProperty('--x', pct(markerPosition.x));
    marker.style.setProperty('--y', pct(markerPosition.y));
    memeCanvas.setAttribute('data-winner-provider-id', winner.provider.id);

    if (winner.model) {
      const winnerNode = nodesLayer.querySelector<HTMLElement>(
        `[data-provider-id="${winner.provider.id}"]`,
      );

      tooltip.innerHTML = buildTooltipMarkup(winner.model);
      tooltip.style.setProperty(
        '--x',
        pct(Math.max(0.2, Math.min(0.8, winnerPosition.x))),
      );
      tooltip.style.setProperty(
        '--y',
        pct(Math.min(0.72, winnerPosition.y + winnerPosition.width * 1.2)),
      );
      tooltip.dataset.align = 'center';

      if (winnerNode) {
        const showTooltip = (): void => {
          tooltip.hidden = false;
          requestAnimationFrame(() => {
            tooltip.classList.add('winner-tooltip--visible');
          });
          winnerNode.classList.add('arc-node--focused');
        };

        const hideTooltip = (): void => {
          tooltip.classList.remove('winner-tooltip--visible');
          winnerNode.classList.remove('arc-node--focused');
        };

        winnerNode.addEventListener('pointerenter', showTooltip);
        winnerNode.addEventListener('pointerleave', hideTooltip);
        winnerNode.addEventListener('focus', showTooltip);
        winnerNode.addEventListener('blur', hideTooltip);

        cleanupWinner = () => {
          winnerNode.removeEventListener('pointerenter', showTooltip);
          winnerNode.removeEventListener('pointerleave', hideTooltip);
          winnerNode.removeEventListener('focus', showTooltip);
          winnerNode.removeEventListener('blur', hideTooltip);
        };
      }

      const winnerName = winner.model.name ?? winner.model.id;
      setStatuses(`${winnerName} is the current hype king.`, `Winner: ${winnerName}`);
      return;
    }

    if (fetching) {
      setStatuses('Fetching the latest model.', `Fetching ${currentSort}.`);
      return;
    }

    if (fetchError) {
      setStatuses(
        `${fetchError} Showing ${winner.provider.label} as a fallback.`,
        `Fetch failed. Marker on ${winner.provider.label} (fallback).`,
      );
      return;
    }

    setStatuses(
      `No ranked model matches the current filters. Marker on ${winner.provider.label} (fallback).`,
      `No ranked match. Marker on ${winner.provider.label} (fallback).`,
    );
  };

  const refreshRanking = (sort: SortOption): void => {
    const currentRequestId = ++requestId;
    activeController?.abort();
    activeController = new AbortController();
    const controller = activeController;

    fetching = true;
    fetchError = undefined;
    renderArc();

    void (async () => {
      try {
        const response = await fetch(buildModelsUrl(sort), { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`OpenRouter request failed with ${response.status}`);
        }

        const payload = (await response.json()) as { data?: OpenRouterModel[] };
        if (controller.signal.aborted || currentRequestId !== requestId) {
          return;
        }

        rankedModels = payload.data ?? [];
        fetching = false;
        renderArc();
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }

        if (currentRequestId !== requestId) {
          return;
        }

        fetching = false;
        fetchError =
          error instanceof Error ? error.message : 'Unable to fetch the latest model.';
        renderArc();
      }
    })();
  };

  tabButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const nextView = button.dataset.viewTab ?? '';
      if (!isViewId(nextView) || nextView === view) {
        return;
      }

      view = nextView;
      syncViewQuery(view);
      updateTabs();
      renderChips();
      renderArc();
    });
  });

  chipsContainer.addEventListener('click', (event) => {
    const chip = (event.target as Element).closest<HTMLButtonElement>('[data-provider-chip]');
    if (!chip) {
      return;
    }

    const providerId = chip.dataset.providerChip as ProviderId | undefined;
    if (!providerId) {
      return;
    }

    if (disabledProviders.has(providerId)) {
      disabledProviders.delete(providerId);
    } else {
      disabledProviders.add(providerId);
    }

    chip.setAttribute('aria-pressed', String(!disabledProviders.has(providerId)));
    renderArc();
  });

  sortSelect?.addEventListener('change', () => {
    const nextSort = sortSelect.value;
    if (!isSortOption(nextSort)) {
      sortSelect.value = defaultSortOption;
      syncSortQuery(defaultSortOption);
      currentSort = defaultSortOption;
      refreshRanking(defaultSortOption);
      return;
    }

    syncSortQuery(nextSort);
    currentSort = nextSort;
    refreshRanking(nextSort);
  });

  downloadButton?.addEventListener('click', async () => {
    downloadButton.disabled = true;
    if (sortStatus) {
      sortStatus.textContent = 'Preparing image.';
    }

    try {
      const roster = getRoster();
      const winner = selectArcWinner(roster, rankedModels);
      const blob = await renderArcPngBlob(roster, winner?.provider.id);
      downloadBlob(blob, `powerful-model-arc-${view}-${currentSort}.png`);
      if (sortStatus) {
        sortStatus.textContent = 'Image downloaded.';
      }
    } catch (error) {
      if (sortStatus) {
        sortStatus.textContent =
          error instanceof Error ? error.message : 'Unable to prepare image.';
      }
    } finally {
      downloadButton.disabled = false;
    }
  });

  renderChips();
  updateTabs();
  refreshRanking(selectedSort);
}

export function renderApp(root: HTMLDivElement): void {
  const searchParams = new URLSearchParams(window.location.search);
  const editorMode = searchParams.get('editor') === '1';
  const selectedSort = getSelectedSort();
  syncSortQuery(selectedSort);

  if (editorMode) {
    renderClassicEditorApp(root, selectedSort);
    return;
  }

  renderArcApp(root, selectedSort);
}
