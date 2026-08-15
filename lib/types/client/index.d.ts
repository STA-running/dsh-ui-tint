/**
 * Custom theme engine browser half. Stacks the user's per-region tints
 * (sidebar / chat / input: color + translucency + brightness) on the active
 * palette through `ctx.theme.overrideTokens`, drives the `#root` depth rule,
 * persists everything through the host write route, and seats the settings
 * row into the General section.
 * @module @deepseek-ai/dsh-client-ui-anime-theme/client
 */
import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client';
import { type AnimeThemeKey } from './locales.ts';
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface LocaleNamespaceMap {
        /** The custom theme settings surface copy. */
        'ui-anime-theme': AnimeThemeKey;
    }
}
/** Required services: the theme service, the locale surface, and the row slot. */
export declare const inject: string[];
/**
 * Client plugin body: drive the tints + depth from the polled section
 * snapshot, and seat the settings row.
 * @param ctx - client root context.
 */
export declare function apply(ctx: ClientContext): void;
export type { AnimeThemeRowInjected } from './AnimeThemeRow.tsx';
//# sourceMappingURL=index.d.ts.map