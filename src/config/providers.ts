export type Region = 'us' | 'cn';

export type ProviderId =
  | 'openai'
  | 'anthropic'
  | 'google'
  | 'x-ai'
  | 'deepseek'
  | 'moonshotai'
  | 'z-ai'
  | 'tencent'
  | 'xiaomi'
  | 'minimax';

export type Provider = {
  id: ProviderId;
  label: string;
  region: Region;
  assetPath: string;
  alt: string;
};

export type ViewId = 'all' | 'us' | 'cn';

/**
 * Provider registry. Order matters:
 * - it defines clockwise circle placement order, and
 * - it defines fallback winner priority when no ranked model matches the roster.
 *
 * `id` MUST equal the OpenRouter author slug (winner match is
 * `latestModel.id.split('/')[0] === provider.id`).
 *
 * Note: registry id `tencent` intentionally maps to `/companies/tecent.png` —
 * the filename typo exists on disk and is preserved.
 */
export const providers: readonly Provider[] = [
  {
    id: 'openai',
    label: 'ChatGPT',
    region: 'us',
    assetPath: '/popular_models/chatgpt.png',
    alt: 'ChatGPT logo',
  },
  {
    id: 'anthropic',
    label: 'Claude',
    region: 'us',
    assetPath: '/popular_models/claude.png',
    alt: 'Claude logo',
  },
  {
    id: 'google',
    label: 'Gemini',
    region: 'us',
    assetPath: '/popular_models/gemini.png',
    alt: 'Gemini logo',
  },
  {
    id: 'x-ai',
    label: 'Grok',
    region: 'us',
    assetPath: '/popular_models/grok.png',
    alt: 'Grok logo',
  },
  {
    id: 'deepseek',
    label: 'DeepSeek',
    region: 'cn',
    assetPath: '/popular_models/deepseek.png',
    alt: 'DeepSeek logo',
  },
  {
    id: 'moonshotai',
    label: 'Moonshot AI',
    region: 'cn',
    assetPath: '/companies/moonshotai.png',
    alt: 'Moonshot AI logo',
  },
  {
    id: 'z-ai',
    label: 'Z.ai',
    region: 'cn',
    assetPath: '/companies/z-ai.png',
    alt: 'Z.ai logo',
  },
  {
    id: 'tencent',
    label: 'Tencent',
    region: 'cn',
    assetPath: '/companies/tecent.png',
    alt: 'Tencent logo',
  },
  {
    id: 'xiaomi',
    label: 'Xiaomi',
    region: 'cn',
    assetPath: '/companies/xiaomi.png',
    alt: 'Xiaomi logo',
  },
  {
    id: 'minimax',
    label: 'MiniMax',
    region: 'cn',
    assetPath: '/companies/minimax.png',
    alt: 'MiniMax logo',
  },
];

export function providersForView(view: ViewId): Provider[] {
  if (view === 'all') {
    return [...providers];
  }

  return providers.filter((provider) => provider.region === view);
}
