/**
 * Anime theme engine host half: registers the durable settings section the
 * browser half binds and re-judges derived state on change. P1 adds the
 * browser theme registrations and the background surface; P0 establishes the
 * settings seam so the section exists before the client binds it.
 * @module @deepseek-ai/dsh-client-ui-anime-theme
 */

import { Context } from '@deepseek-ai/cordis'
import { installSettingsSection, settingsNamespace } from '@deepseek-ai/dsh-settings'
import { makeThemeRoutes } from './routes.ts'
import {
  ANIME_THEME_NAMESPACE, AnimeThemeSettingsSchema, DEFAULT_ANIME_THEME_SETTINGS, type AnimeThemeSettings,
} from './theme-settings.ts'

export { ANIME_THEME_NAMESPACE } from './theme-settings.ts'
export type { AnimeThemeSettings, ThemeRegion } from './theme-settings.ts'
export { THEME_API_PREFIX, WRITABLE_FIELDS } from './routes.ts'

/** Stable cordis plugin name (matches cordis.patch.yml insert id). */
export const name = 'ui-anime-theme'

/** Service dependencies of the host half. */
export const inject = ['webServer']

/**
 * Host plugin body: register the durable section, then re-judge on change.
 * Also serves the same-origin settings write route — the API gateway only
 * exposes whitelisted namespaces to the Web client, so the settings surface
 * writes through this route, which drives the settings service in-process.
 */
export function apply(ctx: Context): void {
  /* v8 ignore next -- the initializer is replaced by installSettingsSection's setSource before any read */
  let current: () => AnimeThemeSettings = () => DEFAULT_ANIME_THEME_SETTINGS
  installSettingsSection(
    ctx,
    settingsNamespace(ANIME_THEME_NAMESPACE),
    AnimeThemeSettingsSchema,
    DEFAULT_ANIME_THEME_SETTINGS,
    {
      setSource: (source) => { current = source },
      onChange: () => {
        // P1: push the resolved section onto the browser theme composition
        // (overrideTokens layers for translucency/brightness/depth) and the
        // background surface through the client composition.
        void current()
      },
    },
  )
  ctx.effect(() => {
    const disposers = makeThemeRoutes(ctx, () => current()).map(route => ctx.webServer.register(route))
    return () => {
      for (const dispose of disposers) dispose()
    }
  }, 'ui-anime-theme: settings read + write route')
}
