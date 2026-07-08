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

export const modelAnchors: Record<ModelKey, ModelAnchor> = {
  chatgpt: {
    x: 0.5,
    y: 0.12,
    width: 0.255,
    assetPath: '/popular_models/chatgpt.png',
    alt: 'ChatGPT logo',
    title: 'ChatGPT',
    markerX: 0.5,
    markerY: 0.252,
    tooltipX: 0.5,
    tooltipY: 0.315,
    tooltipAlign: 'center',
  },
  grok: {
    x: 0.155,
    y: 0.41,
    width: 0.21,
    assetPath: '/popular_models/grok.png',
    alt: 'Grok logo',
    title: 'Grok',
    markerX: 0.265,
    markerY: 0.525,
    tooltipX: 0.3,
    tooltipY: 0.365,
    tooltipAlign: 'left',
  },
  deepseek: {
    x: 0.845,
    y: 0.41,
    width: 0.22,
    assetPath: '/popular_models/deepseek.png',
    alt: 'DeepSeek logo',
    title: 'DeepSeek',
    markerX: 0.735,
    markerY: 0.525,
    tooltipX: 0.705,
    tooltipY: 0.365,
    tooltipAlign: 'right',
  },
  gemini: {
    x: 0.235,
    y: 0.82,
    width: 0.245,
    assetPath: '/popular_models/gemini.png',
    alt: 'Gemini logo',
    title: 'Gemini',
    markerX: 0.375,
    markerY: 0.665,
    tooltipX: 0.28,
    tooltipY: 0.74,
    tooltipAlign: 'left',
  },
  claude: {
    x: 0.79,
    y: 0.81,
    width: 0.24,
    assetPath: '/popular_models/claude.png',
    alt: 'Claude logo',
    title: 'Claude',
    markerX: 0.66,
    markerY: 0.665,
    tooltipX: 0.74,
    tooltipY: 0.74,
    tooltipAlign: 'right',
  },
};
