// @vitest-environment jsdom
/** ui-anime-theme apply wiring: region-tint override composition from the
 * polled section, depth rule painting, row registration and face routing,
 * and teardown. */
import { Context } from '@deepseek-ai/cordis'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SlotRegistry } from '@deepseek-ai/dsh-client-runtime/client'
import { LocaleRuntime } from '@deepseek-ai/dsh-client-locale/client'
import { usePinnedBrowserLanguages } from '@deepseek-ai/dsh-client-test-runtime'
import type { ThemeTokenOverrides } from '@deepseek-ai/dsh-client-ui-theme/client'
import { apply, inject } from '@deepseek-ai/dsh-client-ui-anime-theme/client'
import { AnimeThemeRow, type AnimeThemeRowInjected } from '../src/client/AnimeThemeRow.tsx'
import { THEME_PRESETS } from '../src/client/theme-presets.ts'
import type { createAnimeThemeRowStore } from '../src/client/theme-store.ts'
import { DEFAULT_ANIME_THEME_SETTINGS } from '../src/theme-settings.ts'
import type { AnimeThemeSettings } from '../src/theme-settings.ts'

usePinnedBrowserLanguages('zh-CN')

const SLOT = 'settings.general.item'

afterEach(() => {
  document.body.replaceChildren()
  document.head.replaceChildren()
  vi.unstubAllGlobals()
})

/** Minimal theme-service contract our apply consumes (overrideTokens only). */
class FakeTheme {
  readonly overrides = new Map<string, ThemeTokenOverrides>()

  overrideTokens(source: string, tokens: ThemeTokenOverrides): () => void {
    this.overrides.set(source, tokens)
    return () => {
      if (this.overrides.get(source) === tokens) this.overrides.delete(source)
    }
  }
}

async function bench(sectionPatch: Partial<AnimeThemeSettings> = {}) {
  const ctx = new Context()
  await ctx.plugin(SlotRegistry).await()
  const locale = new LocaleRuntime(ctx)
  ctx.provide('locale', locale)
  const theme = new FakeTheme()
  ctx.provide('theme', theme as never)
  let section: AnimeThemeSettings = { ...DEFAULT_ANIME_THEME_SETTINGS, ...sectionPatch }

  // The section rides the host's own read route (the gateway filters it out of
  // settings.describe); the fetch mock serves it and folds set-section writes
  // back into the mutable section, so each poll reflects committed changes.
  const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
    const path = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    if (path.endsWith('/state')) {
      return Promise.resolve({ ok: true, json: async () => ({ ok: true, section }) } as Response)
    }
    if (path.endsWith('/set-section') && init?.body !== undefined) {
      const { field, value } = JSON.parse(init.body as string) as { field: string; value: unknown }
      section = { ...section, [field]: value }
      return Promise.resolve({ ok: true, json: async () => ({ ok: true }) } as Response)
    }
    return Promise.resolve({ ok: true, json: async () => ({ ok: true }) } as Response)
  })
  vi.stubGlobal('fetch', fetchMock)

  return {
    ctx, slots: ctx.get('slots') as SlotRegistry, locale, fetchMock, theme,
    setSection: (patch: Partial<AnimeThemeSettings>) => { section = { ...section, ...patch } },
  }
}

/** Stand in for the settings shell: declare the General item slot from root. */
function declareItems(slots: SlotRegistry): () => void {
  return slots.register(
    { name: 'root', children: { [SLOT]: { kind: 'list', scope: 'root' } } } as never,
    () => null,
  )
}

/** Mirror the framework's inject choreography for the row entry. */
function faceOf(slots: SlotRegistry) {
  const entry = slots.entries(SLOT).find(candidate => candidate.component === AnimeThemeRow)!
  const handle = entry.store as ReturnType<typeof createAnimeThemeRowStore>
  const instance = handle.create()
  const face = (entry.inject as unknown as (a: typeof instance.actions) => AnimeThemeRowInjected)(instance.actions)
  return { entry, instance, face }
}

/** Drive one poll tick: the client re-reads the section via the host route,
 * then the coalesced rAF recompute runs. */
async function poll(): Promise<void> {
  await vi.advanceTimersByTimeAsync(800)
  // One rAF frame flushes the scheduled apply.
  await vi.advanceTimersByTimeAsync(16)
}

/** Count the set-section fetches one bench's mock has served so far. */
function setCalls(b: Awaited<ReturnType<typeof bench>>): number {
  let count = 0
  for (const call of b.fetchMock.mock.calls) {
    const first: unknown = call[0]
    if (typeof first === 'string' && first.endsWith('/set-section')) count += 1
  }
  return count
}

describe('ui-anime-theme apply', () => {
  it('declares the expected services', () => {
    expect(inject).toEqual(['slots', 'theme', 'locale'])
  })

  it('registers the localized row and mounts the depth rule', async () => {
    const b = await bench()
    declareItems(b.slots)
    await b.ctx.plugin({ inject: [...inject], apply }).await()
    expect(b.locale.bind('ui-anime-theme')('settings.title')).toBe('自定义主题')
    const entry = b.slots.entries(SLOT).find(candidate => candidate.component === AnimeThemeRow)!
    expect(entry.options).toMatchObject({ id: 'anime-theme', order: 20 })
    // The depth rule element is mounted.
    expect(document.querySelector('[data-ui-anime-depth]')).not.toBeNull()
  })

  it('applies the region tints and depth once the section settles after boot', async () => {
    vi.useFakeTimers()
    try {
      const b = await bench({ sidebarAlpha: 50, depth: 30 })
      declareItems(b.slots)
      await b.ctx.plugin({ inject: [...inject], apply }).await()
      await poll()
      const layer = b.theme.overrides.get('ui-anime-theme') as ThemeTokenOverrides
      expect(layer['--dsw-specific-sidebar-fill']?.light).toMatch(/^rgba\(238, 241, 245, 0\.5\)$/)
      expect(layer['--dsw-alias-bg-base']?.light).toMatch(/^rgba\(/)
      const depthStyle = document.querySelector('[data-ui-anime-depth]') as HTMLStyleElement
      expect(depthStyle.textContent).toContain('backdrop-filter:blur(10px)')
    } finally {
      vi.useRealTimers()
    }
  })

  it('routes face writes to the host write route', async () => {
    const b = await bench()
    declareItems(b.slots)
    await b.ctx.plugin({ inject: [...inject], apply }).await()
    const { face } = faceOf(b.slots)
    face.setField('sidebarColor', '#123456')
    face.setField('depth', 40)
    await vi.waitFor(() => {
      expect(b.fetchMock).toHaveBeenCalledWith('/api/ui-anime-theme/set-section', expect.any(Object))
    })
  })

  it('applyPreset writes the preset region colors and tint depth', async () => {
    const b = await bench()
    declareItems(b.slots)
    await b.ctx.plugin({ inject: [...inject], apply }).await()
    const { face } = faceOf(b.slots)
    face.applyPreset(THEME_PRESETS[0]!)
    await vi.waitFor(() => { expect(setCalls(b)).toBe(4) })
  })

  it('reset writes every default field', async () => {
    const b = await bench()
    declareItems(b.slots)
    await b.ctx.plugin({ inject: [...inject], apply }).await()
    const { face } = faceOf(b.slots)
    face.reset()
    await vi.waitFor(() => {
      expect(setCalls(b)).toBe(Object.keys(DEFAULT_ANIME_THEME_SETTINGS).length)
    })
  })

  it('disables the surface (overrides removed, depth emptied) and re-enables it', async () => {
    vi.useFakeTimers()
    try {
      const b = await bench()
      declareItems(b.slots)
      await b.ctx.plugin({ inject: [...inject], apply }).await()
      await poll()
      expect(b.theme.overrides.size).toBe(1)
      b.setSection({ enabled: false })
      await poll()
      expect(b.theme.overrides.size).toBe(0)
      const depthStyle = document.querySelector('[data-ui-anime-depth]') as HTMLStyleElement
      expect(depthStyle.textContent).toBe('')
      b.setSection({ enabled: true })
      await poll()
      expect(b.theme.overrides.size).toBe(1)
    } finally {
      vi.useRealTimers()
    }
  })

  it('ignores non-OK, malformed, unchanged, and failed state responses', async () => {
    vi.useFakeTimers()
    try {
      const b = await bench()
      declareItems(b.slots)
      await b.ctx.plugin({ inject: [...inject], apply }).await()
      // A non-OK response is ignored.
      b.fetchMock.mockImplementationOnce(() => Promise.resolve({ ok: false } as Response))
      await poll()
      // An ok=false payload is ignored.
      b.fetchMock.mockImplementationOnce(() => Promise.resolve({ ok: true, json: async () => ({ ok: false }) } as Response))
      await poll()
      // A payload missing the section is ignored.
      b.fetchMock.mockImplementationOnce(() => Promise.resolve({ ok: true, json: async () => ({ ok: true }) } as Response))
      await poll()
      // A transport failure is swallowed.
      b.fetchMock.mockImplementationOnce(() => Promise.reject(new Error('down')))
      await poll()
      // The surface remains enabled throughout (the default section stuck).
      expect(b.theme.overrides.size).toBe(1)
    } finally {
      vi.useRealTimers()
    }
  })

  it('swallows a failed debounced flush and re-syncs on the next poll', async () => {
    const b = await bench()
    declareItems(b.slots)
    await b.ctx.plugin({ inject: [...inject], apply }).await()
    const { face } = faceOf(b.slots)
    // The flush writes reject; the error callback keeps the client alive.
    b.fetchMock.mockImplementation((input: RequestInfo | URL) => {
      const path = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      if (path.endsWith('/set-section')) return Promise.reject(new Error('down'))
      return Promise.resolve({ ok: true, json: async () => ({ ok: true, section: { ...DEFAULT_ANIME_THEME_SETTINGS } }) } as Response)
    })
    face.setField('depth', 50)
    await new Promise(resolve => setTimeout(resolve, 400))
    // The optimistic value stays in the row mirror despite the failed flush.
    expect(faceOf(b.slots).instance.getSnapshot().section.depth).toBe(50)
  })

  it('starts and stops the poll on visibility changes', async () => {
    const b = await bench()
    declareItems(b.slots)
    await b.ctx.plugin({ inject: [...inject], apply }).await()
    const before = b.fetchMock.mock.calls.length
    // Hide the tab: the poll stops (no further state fetches).
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
    await new Promise(resolve => setTimeout(resolve, 50))
    const during = b.fetchMock.mock.calls.length
    // Repeated hidden events keep the poll stopped (stop() no-op).
    document.dispatchEvent(new Event('visibilitychange'))
    await new Promise(resolve => setTimeout(resolve, 20))
    // Show the tab: an immediate poll + restart.
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
    // A second visible event finds the timer already running (start() no-op).
    document.dispatchEvent(new Event('visibilitychange'))
    await vi.waitFor(() => { expect(b.fetchMock.mock.calls.length).toBeGreaterThan(during) })
    void before
  })

  it('teardown removes the row, the depth rule, and pending timers', async () => {
    const b = await bench()
    declareItems(b.slots)
    const fiber = b.ctx.plugin({ inject: [...inject], apply })
    await fiber.await()
    // Leave a debounced flush and a coalesced rAF in flight before teardown.
    const { face } = faceOf(b.slots)
    face.setField('depth', 60)
    expect(b.slots.entries(SLOT)).toHaveLength(1)
    await fiber.dispose()
    expect(b.slots.entries(SLOT)).toHaveLength(0)
    expect(document.querySelector('[data-ui-anime-depth]')).toBeNull()
  })

  it('teardown with settled timers leaves nothing to clear', async () => {
    vi.useFakeTimers()
    try {
      const b = await bench()
      declareItems(b.slots)
      const fiber = b.ctx.plugin({ inject: [...inject], apply })
      await fiber.await()
      const { face } = faceOf(b.slots)
      face.setField('depth', 60)
      // The flush (250ms) and the rAF frame (16ms) settle before teardown.
      await vi.advanceTimersByTimeAsync(300)
      await fiber.dispose()
      expect(b.slots.entries(SLOT)).toHaveLength(0)
    } finally {
      vi.useRealTimers()
    }
  })
})
