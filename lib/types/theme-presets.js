/**
 * Anime preset themes and background gradients. One preset = a full
 * `--dsw-alias-*` token override set on a light or dark base palette plus a
 * matching background gradient. The values here are the only color authority
 * for the anime surface; the browser half registers them through
 * `ctx.theme.register` and the row renders one card per preset.
 * @module @deepseek-ai/dsh-client-ui-anime-theme/theme-presets
 */
/** The semantic alias set every preset must fully override. */
export const ALIAS_TOKEN_NAMES = [
    '--dsw-alias-bg-base',
    '--dsw-alias-bg-layer-1',
    '--dsw-alias-bg-layer-2',
    '--dsw-alias-bg-overlay',
    '--dsw-alias-border-l1',
    '--dsw-alias-border-l2',
    '--dsw-alias-brand-primary',
    '--dsw-alias-label-primary',
    '--dsw-alias-label-secondary',
    '--dsw-alias-state-error-primary',
    '--dsw-alias-state-success-primary',
    '--dsw-alias-state-warn-primary',
    '--dsw-specific-sidebar-fill',
];
const WHALE_DEEP = {
    id: 'whale-deep',
    labelKey: 'preset.whale-deep',
    colorScheme: 'dark',
    tokens: {
        '--dsw-alias-bg-base': '#0a1628',
        '--dsw-alias-bg-layer-1': '#10203a',
        '--dsw-alias-bg-layer-2': '#16294a',
        '--dsw-alias-bg-overlay': '#0d1b33',
        '--dsw-alias-border-l1': '#1e3a5f',
        '--dsw-alias-border-l2': '#2a4d7a',
        '--dsw-alias-brand-primary': '#4f8df9',
        '--dsw-alias-label-primary': '#e8f0fe',
        '--dsw-alias-label-secondary': '#9db4d6',
        '--dsw-alias-state-error-primary': '#ff6b7a',
        '--dsw-alias-state-success-primary': '#4ade80',
        '--dsw-alias-state-warn-primary': '#fbbf24',
        '--dsw-specific-sidebar-fill': '#0d1b33',
    },
    gradient: 'linear-gradient(160deg, #0a1628 0%, #10203a 45%, #1a3a6b 100%)',
};
const SAKURA = {
    id: 'sakura',
    labelKey: 'preset.sakura',
    colorScheme: 'light',
    tokens: {
        '--dsw-alias-bg-base': '#fff5f7',
        '--dsw-alias-bg-layer-1': '#ffffff',
        '--dsw-alias-bg-layer-2': '#ffeef1',
        '--dsw-alias-bg-overlay': '#ffffff',
        '--dsw-alias-border-l1': '#f3d9de',
        '--dsw-alias-border-l2': '#e8c3cb',
        '--dsw-alias-brand-primary': '#ec6a8f',
        '--dsw-alias-label-primary': '#4a2b33',
        '--dsw-alias-label-secondary': '#9a7b84',
        '--dsw-alias-state-error-primary': '#e5484d',
        '--dsw-alias-state-success-primary': '#2f9e6e',
        '--dsw-alias-state-warn-primary': '#d97706',
        '--dsw-specific-sidebar-fill': '#ffeef1',
    },
    gradient: 'linear-gradient(160deg, #ffeef2 0%, #ffd9e2 50%, #fff0f5 100%)',
};
const MIDNIGHT = {
    id: 'midnight',
    labelKey: 'preset.midnight',
    colorScheme: 'dark',
    tokens: {
        '--dsw-alias-bg-base': '#131126',
        '--dsw-alias-bg-layer-1': '#1c1936',
        '--dsw-alias-bg-layer-2': '#252147',
        '--dsw-alias-bg-overlay': '#181530',
        '--dsw-alias-border-l1': '#332e5c',
        '--dsw-alias-border-l2': '#453f75',
        '--dsw-alias-brand-primary': '#a78bfa',
        '--dsw-alias-label-primary': '#f0ecff',
        '--dsw-alias-label-secondary': '#a89fd6',
        '--dsw-alias-state-error-primary': '#fb7185',
        '--dsw-alias-state-success-primary': '#34d399',
        '--dsw-alias-state-warn-primary': '#fbbf24',
        '--dsw-specific-sidebar-fill': '#181530',
    },
    gradient: 'linear-gradient(160deg, #131126 0%, #1c1936 45%, #2a2560 100%)',
};
const MINT = {
    id: 'mint',
    labelKey: 'preset.mint',
    colorScheme: 'light',
    tokens: {
        '--dsw-alias-bg-base': '#f2fbf7',
        '--dsw-alias-bg-layer-1': '#ffffff',
        '--dsw-alias-bg-layer-2': '#e3f6ee',
        '--dsw-alias-bg-overlay': '#ffffff',
        '--dsw-alias-border-l1': '#cdeee0',
        '--dsw-alias-border-l2': '#b0e2cd',
        '--dsw-alias-brand-primary': '#14b8a6',
        '--dsw-alias-label-primary': '#1f3a33',
        '--dsw-alias-label-secondary': '#6f9489',
        '--dsw-alias-state-error-primary': '#e5484d',
        '--dsw-alias-state-success-primary': '#0ea472',
        '--dsw-alias-state-warn-primary': '#d97706',
        '--dsw-specific-sidebar-fill': '#e3f6ee',
    },
    gradient: 'linear-gradient(160deg, #e6f9f2 0%, #cdf3e6 50%, #f2fbf7 100%)',
};
/** All anime presets in registration (and card) order. */
export const ANIME_PRESETS = [
    WHALE_DEEP, SAKURA, MIDNIGHT, MINT,
];
/** Background gradients keyed by preset id (the gradient-mode palette). */
export const ANIME_GRADIENTS = Object.fromEntries(ANIME_PRESETS.map(preset => [preset.id, preset.gradient]));
/** Whether an id names one of the shipped anime presets.
 * @param id - the theme id to test.
 * @returns true when the id is a shipped preset.
 */
export function isAnimePreset(id) {
    return ANIME_PRESETS.some(preset => preset.id === id);
}
//# sourceMappingURL=theme-presets.js.map