import modelLayoutConfig from './model-layout.json';

type ModelAnchor = {
  x: number;
  y: number;
  width: number;
  assetPath: string;
  alt: string;
  title: string;
  markerX: number;
  markerY: number;
  tooltipX: number;
  tooltipY: number;
  tooltipAlign: 'left' | 'center' | 'right';
};

export type ModelKey = 'chatgpt' | 'grok' | 'deepseek' | 'gemini' | 'claude';

export type ModelLayout = {
  x: number;
  y: number;
  width: number;
};

export type ModelLayoutMap = Record<ModelKey, ModelLayout>;

export const defaultModelLayout = modelLayoutConfig as ModelLayoutMap;

const sharedMarker = {
  markerX: 0.375,
  markerY: 0.63,
};

export const modelAnchors: Record<ModelKey, ModelAnchor> = {
  chatgpt: {
    ...defaultModelLayout.chatgpt,
    assetPath: '/popular_models/chatgpt.png',
    alt: 'ChatGPT logo',
    title: 'ChatGPT',
    ...sharedMarker,
    tooltipX: 0.49,
    tooltipY: 0.31,
    tooltipAlign: 'center',
  },
  grok: {
    ...defaultModelLayout.grok,
    assetPath: '/popular_models/grok.png',
    alt: 'Grok logo',
    title: 'Grok',
    ...sharedMarker,
    tooltipX: 0.29,
    tooltipY: 0.365,
    tooltipAlign: 'left',
  },
  deepseek: {
    ...defaultModelLayout.deepseek,
    assetPath: '/popular_models/deepseek.png',
    alt: 'DeepSeek logo',
    title: 'DeepSeek',
    ...sharedMarker,
    tooltipX: 0.71,
    tooltipY: 0.365,
    tooltipAlign: 'right',
  },
  gemini: {
    ...defaultModelLayout.gemini,
    assetPath: '/popular_models/gemini.png',
    alt: 'Gemini logo',
    title: 'Gemini',
    ...sharedMarker,
    tooltipX: 0.32,
    tooltipY: 0.74,
    tooltipAlign: 'left',
  },
  claude: {
    ...defaultModelLayout.claude,
    assetPath: '/popular_models/claude.png',
    alt: 'Claude logo',
    title: 'Claude',
    ...sharedMarker,
    tooltipX: 0.71,
    tooltipY: 0.74,
    tooltipAlign: 'right',
  },
};
