/**
 * Anime theme host routes — a same-origin read and write pair. The API gateway
 * only exposes whitelisted settings namespaces to the Web client, so both
 * browser reads and writes to `ui-anime-theme` are refused (`settings-not-
 * exposed`); these routes serve the section and call the settings service
 * in-process instead, which is always allowed.
 * @module @deepseek-ai/dsh-client-ui-anime-theme/routes
 */
import type { Context } from '@deepseek-ai/cordis';
import type { WebRoute } from '@deepseek-ai/dsh-host-webserver';
import { type AnimeThemeSettings } from './theme-settings.ts';
/** Browser-facing base path of the anime theme API. */
export declare const THEME_API_PREFIX = "/api/ui-anime-theme";
/** Section fields the settings surface may write through the route. */
export declare const WRITABLE_FIELDS: readonly string[];
/**
 * Build the settings read + write routes.
 * @param ctx - host context whose settings service the write route drives.
 * @param getSection - thunk returning the authoritative section (host scope).
 * @returns the route list for `webServer.register`.
 */
export declare function makeThemeRoutes(ctx: Context, getSection: () => AnimeThemeSettings): WebRoute[];
//# sourceMappingURL=routes.d.ts.map