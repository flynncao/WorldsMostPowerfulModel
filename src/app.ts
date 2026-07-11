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

const modelOrder: ModelKey[] = ['chatgpt', 'grok', 'deepseek', 'gemini', 'claude'];
const sharedSubtitle = "Introducing the world's most powerful model";
const endpoint =
  'https://openrouter.ai/api/v1/models?sort=intelligence-high-to-low&model_authors=anthropic,openai,x-ai,google,deepseek,moonshotai,z-ai,tencent,xiaomi';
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
  modelLayout: ModelLayoutMap;
  selectedArrowId: string;
  selectedPointKey: ArrowPointKey;
  selectedModelKey: ModelKey;
  draggingPointKey?: ArrowPointKey;
  draggingArrowId?: string;
  draggingModelKey?: ModelKey;
};

function pct(value: number): string {
  return `${(value * 100).toFixed(3)}%`;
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
      <div class="editor-panel__section">
        <span class="editor-panel__label">Selected</span>
        <p class="editor-panel__copy" data-editor-selection></p>
      </div>
      <pre class="editor-panel__coords" data-editor-coords></pre>
      <div class="editor-panel__actions">
        <button class="editor-panel__button" type="button" data-editor-save ${import.meta.env.DEV ? '' : 'disabled'}>
          Save file
        </button>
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
  const modelWidth = root.querySelector<HTMLInputElement>('[data-editor-model-width]');
  const selection = root.querySelector<HTMLElement>('[data-editor-selection]');
  const coords = root.querySelector<HTMLElement>('[data-editor-coords]');
  const status = root.querySelector<HTMLElement>('[data-editor-status]');
  const saveButton = root.querySelector<HTMLButtonElement>('[data-editor-save]');
  const copyButton = root.querySelector<HTMLButtonElement>('[data-editor-copy]');
  const resetButton = root.querySelector<HTMLButtonElement>('[data-editor-reset]');

  if (
    !svg ||
    !editorLayer ||
    !modeSelect ||
    !arrowSelect ||
    !modelSelect ||
    !modelWidth ||
    !selection ||
    !coords ||
    !status ||
    !saveButton ||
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
  const modelWidthElement = modelWidth;
  const selectionElement = selection;
  const coordsElement = coords;
  const statusElement = status;
  const saveButtonElement = saveButton;
  const copyButtonElement = copyButton;
  const resetButtonElement = resetButton;

  const initialCurves = cloneArrowCurves(defaultArrowCurves);
  const initialModelLayout = cloneModelLayout(defaultModelLayout);
  const state: EditorState = {
    mode: 'arrows',
    curves: cloneArrowCurves(initialCurves),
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
      node?.style.setProperty('--w', pct(layout.width));
    });
  }

  function setModelLayout(model: ModelKey, layout: Partial<ModelLayout>): void {
    const current = state.modelLayout[model];
    state.modelLayout[model] = {
      x: layout.x === undefined ? current.x : clampUnit(layout.x),
      y: layout.y === undefined ? current.y : clampUnit(layout.y),
      width: layout.width === undefined ? current.width : clampModelWidth(layout.width),
    };
    updateModelElements();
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
              const width = layout.width * viewBoxSize;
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
    modeSelectElement.value = state.mode;
    arrowSelectElement.value = state.selectedArrowId;
    modelSelectElement.value = state.selectedModelKey;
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

export function renderApp(root: HTMLDivElement): void {
  const editorMode = new URLSearchParams(window.location.search).get('editor') === '1';

  root.innerHTML = `
    <main class="page-shell${editorMode ? ' page-shell--editor' : ''}">
      <section class="meme-stage" aria-label="Powerful Model Meme Tracker">
        <div class="meme-canvas${editorMode ? ' meme-canvas--editor' : ''}" style="--canvas-width:${canvas.width}; --canvas-height:${canvas.height};">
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
            ${editorMode ? '<g class="editor-layer" data-editor-layer></g>' : ''}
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
      ${editorMode ? createEditorPanelMarkup(defaultArrowCurves) : ''}
    </main>
  `;

  if (editorMode) {
    setupLayoutEditor(root);
  }

  void hydrateWinner(root);
}
