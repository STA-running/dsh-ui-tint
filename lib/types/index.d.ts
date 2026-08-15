/**
 * Anime theme engine host half: registers the durable settings section the
 * browser half binds and re-judges derived state on change. P1 adds the
 * browser theme registrations and the background surface; P0 establishes the
 * settings seam so the section exists before the client binds it.
 * @module @deepseek-ai/dsh-client-ui-anime-theme
 */
import { Context } from '@deepseek-ai/cordis';
export { ANIME_THEME_NAMESPACE } from './theme-settings.ts';
export type { AnimeThemeSettings, ThemeRegion } from './theme-settings.ts';
export { THEME_API_PREFIX, WRITABLE_FIELDS } from './routes.ts';
/** Stable cordis plugin name (matches cordis.patch.yml insert id). */
export declare const name = "ui-anime-theme";
/** Service dependencies of the host half. */
export declare const inject: string[];
/**
 * Host plugin body: register the durable section, then re-judge on change.
 * Also serves the same-origin settings write route — the API gateway only
 * exposes whitelisted namespaces to the Web client, so the settings surface
 * writes through this route, which drives the settings service in-process.
 */
export declare function apply(ctx: Context): void;
//# sourceMappingURL=index.d.ts.map