/**
 * Custom theme engine browser half. Stacks the user's per-region tints
 * (sidebar / chat / input: color + translucency + brightness) on the active
 * palette through `ctx.theme.overrideTokens`, drives the `#root` depth rule,
 * persists everything through the host write route, and seats the settings
 * row into the General section.
 * @module @deepseek-ai/dsh-client-ui-anime-theme/client
 */

import type { BoundActions } from '@deepseek-ai/dsh-client-ui-slots'
import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client'
// Type-only: pulls the settings-surface SlotMap merge ('settings.general.item').
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
// Type-only: pulls the locale plugin's Context merge (ctx.locale).
import type {} from '@deepseek-ai/dsh-client-locale/client'
// Type-only: pulls the theme service Context merge (ctx.theme).
import type {} from '@deepseek-ai/dsh-client-ui-theme/client'
import {
  DEFAULT_ANIME_THEME_SETTINGS, type AnimeThemeSettings,
} from '../theme-settings.ts'
import { AnimeThemeRow, type AnimeThemeRowInjected } from './AnimeThemeRow.tsx'
import { createAnimeThemeRowStore } from './theme-store.ts'
import { buildOverrides } from './theme-engine.ts'
import { applyDepth, createDepthStyle } from './background.ts'
import { NS, en, zh, type AnimeThemeKey } from './locales.ts'

/** Override-layer source identity (one layer, replaced on every re-apply). */
const OVERRIDE_SOURCE = 'ui-anime-theme'

/** Same-origin API prefix (spelled here: the host half owns the routes module). */
const THEME_API_PREFIX = '/api/ui-anime-theme'

/** Poll interval for the host section snapshot. */
const POLL_MS = 800

/** Debounce window before pending slider writes flush to the host. */
const FLUSH_MS = 250

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** The custom theme settings surface copy. */
    'ui-anime-theme': AnimeThemeKey
  }
}

/** Required services: the theme service, the locale surface, and the row slot. */
export const inject = ['slots', 'theme', 'locale']

/**
 * Persist one section field through the host write route. The API gateway
 * refuses both reads and writes of non-whitelisted namespaces to the Web
 * client, so this section rides the host's own route family instead of
 * `settingsScope`; the host calls the settings service in-process.
 * @param field - the section field to write.
 * @param value - the JSON value to store.
 * @returns settlement after the write request completes.
 */
function writeSection(field: string, value: unknown): Promise<void> {
  return fetch(`${THEME_API_PREFIX}/set-section`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ field, value }),
  }).then(() => {})
}

/** A `state` route payload as the browser reads it. */
interface ThemeStateResponse {
  ok: boolean
  section?: AnimeThemeSettings
}

/**
 * Client plugin body: drive the tints + depth from the polled section
 * snapshot, and seat the settings row.
 * @param ctx - client root context.
 */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'ui-anime-theme: dictionaries')

  // The durable section rides the host's own read route (the gateway filters
  // non-whitelisted namespaces out of settings.describe), so the client keeps
  // the latest snapshot here. Slider drags update it optimistically (pending
  // fields overlay the polled authority) and flush to the host on a debounce,
  // so dragging never waits on the network.
  let section: AnimeThemeSettings = { ...DEFAULT_ANIME_THEME_SETTINGS }
  let pending: Record<string, unknown> = {}

  // Depth rule element owning the `#root` backdrop-filter.
  const depthStyle = createDepthStyle()
  ctx.effect(() => {
    document.head.append(depthStyle)
    return () => {
      depthStyle.remove()
    }
  }, 'ui-anime-theme: depth surface')

  // One re-apply pipeline: recompose the region tints + depth from the
  // section snapshot, then mirror the row store. Drag ticks coalesce through
  // one requestAnimationFrame so the visual recompute runs at most once per
  // frame instead of once per input event.
  const store = createAnimeThemeRowStore()
  let bound: BoundActions<typeof store> | undefined
  let overrideDispose: (() => void) | undefined
  let revision = 0
  let rafId: number | undefined
  const applySection = (): void => {
    const current = section
    revision += 1
    overrideDispose?.()
    overrideDispose = undefined
    if (current.enabled) {
      overrideDispose = ctx.theme.overrideTokens(OVERRIDE_SOURCE, buildOverrides(current))
      applyDepth(depthStyle, current.depth)
    } else {
      depthStyle.textContent = ''
    }
    bound?.sync({ ...current }, revision)
  }
  const scheduleApply = (): void => {
    if (rafId !== undefined) return
    rafId = requestAnimationFrame(() => {
      rafId = undefined
      applySection()
    })
  }

  // Debounced flush: batched set-section writes for the pending fields, then
  // a re-poll so the authoritative section catches up.
  let flushTimer: number | undefined
  const flushPending = (): void => {
    flushTimer = undefined
    const patch = pending
    pending = {}
    const writes = Object.entries(patch).map(([field, value]) => writeSection(field, value))
    void Promise.all(writes).then(() => { pollNow() }, () => { /* next poll resyncs */ })
  }

  // Poll the host section snapshot while the tab is visible; re-apply only
  // when the merged section (authority + pending) actually moved.
  let sectionSnapshot = JSON.stringify(DEFAULT_ANIME_THEME_SETTINGS)
  const pollNow = (): void => {
    void fetch(`${THEME_API_PREFIX}/state`).then(async (response) => {
      if (!response.ok) return
      const body = await response.json() as ThemeStateResponse
      if (!body.ok || body.section === undefined) return
      const merged = { ...body.section, ...pending }
      const encoded = JSON.stringify(merged)
      if (encoded === sectionSnapshot) return
      sectionSnapshot = encoded
      section = merged
      scheduleApply()
    }, () => {
      // A transport error is transient; the next poll resyncs.
    })
  }
  ctx.effect(() => {
    let timer: number | undefined
    const stop = (): void => {
      if (timer !== undefined) {
        window.clearInterval(timer)
        timer = undefined
      }
    }
    const start = (): void => {
      if (timer === undefined && document.visibilityState === 'visible') {
        timer = window.setInterval(pollNow, POLL_MS)
      }
    }
    const onVisibility = (): void => {
      if (document.visibilityState === 'visible') {
        pollNow()
        start()
      } else {
        stop()
      }
    }
    start()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      stop()
      document.removeEventListener('visibilitychange', onVisibility)
      if (flushTimer !== undefined) window.clearTimeout(flushTimer)
      if (rafId !== undefined) cancelAnimationFrame(rafId)
    }
  }, 'ui-anime-theme: poll')

  pollNow()
  applySection()

  const injected = (actions: BoundActions<typeof store>): AnimeThemeRowInjected => {
    bound = actions
    applySection()
    // Optimistic write: the merged section updates immediately (coalesced to
    // one rAF recompute) and the debounced flush persists it to the host.
    const writeField = (field: string, value: unknown): void => {
      pending[field] = value
      section = { ...section, [field]: value }
      const encoded = JSON.stringify(section)
      if (encoded !== sectionSnapshot) {
        sectionSnapshot = encoded
        scheduleApply()
      }
      if (flushTimer !== undefined) window.clearTimeout(flushTimer)
      flushTimer = window.setTimeout(flushPending, FLUSH_MS)
    }
    return {
      setField: (field, value) => { writeField(field, value) },
      applyPreset: (preset) => {
        writeField('sidebarColor', preset.sidebarColor)
        writeField('chatColor', preset.chatColor)
        writeField('inputColor', preset.inputColor)
        writeField('tintDepth', preset.tintDepth)
      },
      reset: () => {
        for (const [field, value] of Object.entries(DEFAULT_ANIME_THEME_SETTINGS)) {
          writeField(field, value)
        }
      },
    }
  }
  ctx.slots.inject('settings.general.item', () => ctx.slots.register({
    name: 'settings.general.item',
    id: 'anime-theme',
    order: 20,
    store,
    locale: NS,
    inject: injected,
  }, AnimeThemeRow))
}

export type { AnimeThemeRowInjected } from './AnimeThemeRow.tsx'
