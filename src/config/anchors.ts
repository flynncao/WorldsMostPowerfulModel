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
    y: 0.118,
    width: 0.34,
    assetPath: '/popular_models/chatgpt.png',
    alt: 'ChatGPT logo',
    title: 'ChatGPT',
    markerX: 0.375,
    markerY: 0.63,
    tooltipX: 0.49,
    tooltipY: 0.31,
    tooltipAlign: 'center',
  },
  grok: {
    x: 0.19,
    y: 0.405,
    width: 0.315,
    assetPath: '/popular_models/grok.png',
    alt: 'Grok logo',
    title: 'Grok',
    markerX: 0.375,
    markerY: 0.63,
    tooltipX: 0.29,
    tooltipY: 0.365,
    tooltipAlign: 'left',
  },
  deepseek: {
    x: 0.8,
    y: 0.405,
    width: 0.275,
    assetPath: '/popular_models/deepseek.png',
    alt: 'DeepSeek logo',
    title: 'DeepSeek',
    markerX: 0.375,
    markerY: 0.63,
    tooltipX: 0.71,
    tooltipY: 0.365,
    tooltipAlign: 'right',
  },
  gemini: {
    x: 0.245,
    y: 0.805,
    width: 0.37,
    assetPath: '/popular_models/gemini.png',
    alt: 'Gemini logo',
    title: 'Gemini',
    markerX: 0.375,
    markerY: 0.63,
    tooltipX: 0.32,
    tooltipY: 0.74,
    tooltipAlign: 'left',
  },
  claude: {
    x: 0.755,
    y: 0.785,
    width: 0.315,
    assetPath: '/popular_models/claude.png',
    alt: 'Claude logo',
    title: 'Claude',
    markerX: 0.375,
    markerY: 0.63,
    tooltipX: 0.71,
    tooltipY: 0.74,
    tooltipAlign: 'right',
  },
};
