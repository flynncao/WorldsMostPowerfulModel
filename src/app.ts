import { canvas } from './config/canvas';
import { modelAnchors, type ModelKey } from './config/anchors';

const modelOrder: ModelKey[] = ['chatgpt', 'grok', 'deepseek', 'gemini', 'claude'];
const sharedSubtitle = "Introducing the world's most powerful model";
const endpoint =
  'https://openrouter.ai/api/v1/models?sort=intelligence-high-to-low&model_authors=anthropic,openai,x-ai,google,deepseek,moonshotai,z-ai,tencent,xiaomi';
const arrowPaths = [
  'M 305 138 C 375 84, 535 84, 635 145',
  'M 760 255 C 840 340, 848 500, 776 630',
  'M 690 802 C 590 854, 420 852, 310 790',
  'M 178 690 C 110 590, 112 420, 182 305',
  'M 205 250 C 225 208, 255 168, 292 145',
];
const providerMap: Record<string, ModelKey> = {
  anthropic: 'claude',
  openai: 'chatgpt',
  google: 'gemini',
  'x-ai': 'grok',
  deepseek: 'deepseek',
};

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

function pct(value: number): string {
  return `${(value * 100).toFixed(3)}%`;
}

function createModelMarkup(model: ModelKey, active = false): string {
  const anchor = modelAnchors[model];

  return `
    <article
      class="model-node model-node--${model}${active ? ' model-node--active' : ''}"
      data-model-key="${model}"
      style="--x:${pct(anchor.x)}; --y:${pct(anchor.y)}; --w:${pct(anchor.width)};"
      tabindex="${active ? '0' : '-1'}"
      aria-disabled="${active ? 'false' : 'true'}"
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

function formatList(values?: string[]): string {
  return values?.length ? values.join(', ') : 'n/a';
}

function formatPricing(value?: string): string {
  return value ? `$${value}/token` : 'n/a';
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

async function hydrateWinner(root: HTMLDivElement): Promise<void> {
  const marker = root.querySelector<HTMLElement>('[data-marker]');
  const tooltip = root.querySelector<HTMLElement>('[data-tooltip]');
  const liveStatus = root.querySelector<HTMLElement>('[data-live-status]');
  const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-model-key]'));

  if (!marker || !tooltip || !liveStatus) {
    return;
  }

  try {
    const response = await fetch(endpoint);
    if (!response.ok) {
      throw new Error(`OpenRouter request failed with ${response.status}`);
    }

    const payload = (await response.json()) as { data?: OpenRouterModel[] };
    const { latestModel, modelKey } = parseWinnerModel(payload.data ?? []);

    if (!latestModel) {
      liveStatus.textContent = 'No latest model was returned.';
      marker.hidden = true;
      return;
    }

    if (!modelKey) {
      liveStatus.textContent = `${latestModel.id} is not represented by a local model image yet.`;
      marker.hidden = true;
      return;
    }

    const activeAnchor = modelAnchors[modelKey];
    const activeNode = root.querySelector<HTMLElement>(`[data-model-key="${modelKey}"]`);

    if (!activeNode) {
      marker.hidden = true;
      return;
    }

    nodes.forEach((node) => {
      const isActive = node === activeNode;
      node.classList.toggle('model-node--active', isActive);
      node.tabIndex = isActive ? 0 : -1;
      node.setAttribute('aria-disabled', isActive ? 'false' : 'true');
    });

    marker.hidden = false;
    marker.style.setProperty('--x', pct(activeAnchor.markerX));
    marker.style.setProperty('--y', pct(activeAnchor.markerY));

    tooltip.innerHTML = buildTooltipMarkup(latestModel);
    tooltip.style.setProperty('--x', pct(activeAnchor.tooltipX));
    tooltip.style.setProperty('--y', pct(activeAnchor.tooltipY));
    tooltip.dataset.align = activeAnchor.tooltipAlign;

    const showTooltip = (): void => {
      tooltip.hidden = false;
      activeNode.classList.add('model-node--focused');
    };

    const hideTooltip = (): void => {
      tooltip.hidden = true;
      activeNode.classList.remove('model-node--focused');
    };

    activeNode.addEventListener('pointerenter', showTooltip);
    activeNode.addEventListener('pointerleave', hideTooltip);
    activeNode.addEventListener('focus', showTooltip);
    activeNode.addEventListener('blur', hideTooltip);

    liveStatus.textContent = `${latestModel.name ?? latestModel.id} is the current hype king.`;
  } catch (error) {
    marker.hidden = true;
    tooltip.hidden = true;
    liveStatus.textContent =
      error instanceof Error ? error.message : 'Unable to fetch the latest model.';
  }
}

export function renderApp(root: HTMLDivElement): void {
  root.innerHTML = `
    <main class="page-shell">
      <section class="meme-stage" aria-label="Powerful Model Meme Tracker">
        <div class="meme-canvas" style="--canvas-width:${canvas.width}; --canvas-height:${canvas.height};">
          <svg class="arrow-layer" viewBox="0 0 1000 1000" aria-hidden="true" focusable="false">
            <defs>
              <marker
                id="arrowhead"
                markerWidth="12"
                markerHeight="12"
                refX="9"
                refY="7"
                orient="auto"
                markerUnits="userSpaceOnUse"
              >
                <path d="M 0 0 L 12 7 L 0 14" fill="none" stroke="#111111" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" />
              </marker>
            </defs>
            ${arrowPaths
              .map(
                (path) =>
                  `<path class="arrow-path" d="${path}" marker-end="url(#arrowhead)" />`,
              )
              .join('')}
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
    </main>
  `;

  void hydrateWinner(root);
}
