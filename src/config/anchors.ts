type ModelAnchor = {
  x: number;
  y: number;
  width: number;
  assetPath: string;
  alt: string;
};

type CleanupAnchor = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type ModelKey = 'chatgpt' | 'grok' | 'deepseek' | 'gemini' | 'claude';

export const modelAnchors: Record<ModelKey, ModelAnchor> = {
  chatgpt: {
    x: 0.507,
    y: 0.107,
    width: 0.31,
    assetPath: '/popular_models/chatgpt.png',
    alt: 'ChatGPT logo',
  },
  grok: {
    x: 0.163,
    y: 0.398,
    width: 0.25,
    assetPath: '/popular_models/grok.png',
    alt: 'Grok logo',
  },
  deepseek: {
    x: 0.796,
    y: 0.392,
    width: 0.275,
    assetPath: '/popular_models/deepseek.png',
    alt: 'DeepSeek logo',
  },
  gemini: {
    x: 0.255,
    y: 0.808,
    width: 0.305,
    assetPath: '/popular_models/gemini.png',
    alt: 'Gemini logo',
  },
  claude: {
    x: 0.793,
    y: 0.792,
    width: 0.305,
    assetPath: '/popular_models/claude.png',
    alt: 'Claude logo',
  },
};

export const modelCleanup: Record<ModelKey, CleanupAnchor> = {
  chatgpt: {
    x: 0.51,
    y: 0.107,
    width: 0.56,
    height: 0.12,
  },
  grok: {
    x: 0.175,
    y: 0.398,
    width: 0.47,
    height: 0.12,
  },
  deepseek: {
    x: 0.808,
    y: 0.392,
    width: 0.47,
    height: 0.12,
  },
  gemini: {
    x: 0.27,
    y: 0.808,
    width: 0.48,
    height: 0.13,
  },
  claude: {
    x: 0.8,
    y: 0.792,
    width: 0.5,
    height: 0.14,
  },
};

export const markerCleanup = {
  x: 0.392,
  y: 0.666,
  width: 0.26,
  height: 0.23,
} as const;

export const markerAnchor = {
  x: 0.378,
  y: 0.617,
} as const;
