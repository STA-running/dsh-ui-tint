import type { PropsLocale, PropsRuntime, PropsStore } from '@deepseek-ai/dsh-client-ui-slots';
import type { AnimeThemeSettings } from '../theme-settings.ts';
import { type ThemePreset } from './theme-presets.ts';
import type { createAnimeThemeRowStore } from './theme-store.ts';
/** Injected business face: field writes, the preset apply, and the wholesale reset. */
export interface AnimeThemeRowInjected {
    /** Persist one durable section field through the host write route. */
    setField: (field: keyof AnimeThemeSettings, value: AnimeThemeSettings[keyof AnimeThemeSettings]) => void;
    /** Apply one preset's three region colors. */
    applyPreset: (preset: ThemePreset) => void;
    /** Restore every field to its default. */
    reset: () => void;
}
/** Full component props: runtime share + store share + locale seat + injected face. */
export type AnimeThemeRowComponentProps = PropsRuntime<'settings.general.item'> & PropsStore<ReturnType<typeof createAnimeThemeRowStore>> & PropsLocale<'ui-anime-theme'> & AnimeThemeRowInjected;
/**
 * Render the custom theme row. The tuning surface expands only while the
 * master switch is on; off shows the title + switch alone.
 * @param props - composed slot props.
 * @returns the row element tree.
 */
export declare function AnimeThemeRow({ t, useStore, setField, applyPreset, reset, }: AnimeThemeRowComponentProps): import("react").JSX.Element;
//# sourceMappingURL=AnimeThemeRow.d.ts.map