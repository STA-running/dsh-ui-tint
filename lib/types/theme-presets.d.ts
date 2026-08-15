/**
 * Anime preset themes and background gradients. One preset = a full
 * `--dsw-alias-*` token override set on a light or dark base palette plus a
 * matching background gradient. The values here are the only color authority
 * for the anime surface; the browser half registers them through
 * `ctx.theme.register` and the row renders one card per preset.
 * @module @deepseek-ai/dsh-client-ui-anime-theme/theme-presets
 */
import type { ThemeTokens } from '@deepseek-ai/dsh-client-ui-theme/client';
/** The semantic alias set every preset must fully override. */
export declare const ALIAS_TOKEN_NAMES: readonly string[];
/** One anime preset: identity, base palette, token overrides, and its gradient. */
export interface AnimePreset {
    /** Theme id registered into the theme service. */
    id: string;
    /** Locale key for the card label (under the `ui-anime-theme` namespace). */
    labelKey: string;
    /** Which base palette the preset builds on. */
    colorScheme: 'light' | 'dark';
    /** Alias-token overrides applied over the base palette. */
    tokens: ThemeTokens;
    /** Background gradient (CSS `background` value). */
    gradient: string;
}
/** All anime presets in registration (and card) order. */
export declare const ANIME_PRESETS: readonly AnimePreset[];
/** Background gradients keyed by preset id (the gradient-mode palette). */
export declare const ANIME_GRADIENTS: Readonly<Record<string, string>>;
/** Whether an id names one of the shipped anime presets.
 * @param id - the theme id to test.
 * @returns true when the id is a shipped preset.
 */
export declare function isAnimePreset(id: string): boolean;
//# sourceMappingURL=theme-presets.d.ts.map