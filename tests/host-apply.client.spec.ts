/** ui-anime-theme host half: registers the durable settings section, serves
 * the settings read + write routes, and survives settings-change callbacks. */
import { Context } from '@deepseek-ai/cordis'
import { describe, expect, it, vi } from 'vitest'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { apply } from '../src/index.ts'
import { ANIME_THEME_NAMESPACE, AnimeThemeSettingsSchema, DEFAULT_ANIME_THEME_SETTINGS } from '../src/theme-settings.ts'
import { settingsNamespace } from '@deepseek-ai/dsh-settings'

function bench() {
  const ctx = new Context()
  let value = { ...DEFAULT_ANIME_THEME_SETTINGS }
  const watchers: (() => void)[] = []
  const register = vi.fn(() => ({
    get: () => value,
    watch: (cb: () => void): (() => void) => {
      watchers.push(cb)
      return () => {}
    },
  }))
  ctx.provide('settings', { register } as never)
  const routes = new Map<string, { handler: (req: IncomingMessage, res: ServerResponse) => void | Promise<void> }>()
  const webServer = {
    register: vi.fn((route: {
      path: string
      handler: (req: IncomingMessage, res: ServerResponse) => void | Promise<void>
    }): (() => void) => {
      routes.set(route.path, route)
      return () => { routes.delete(route.path) }
    }),
  }
  ctx.provide('webServer', webServer as never)
  return {
    ctx, register, webServer, routes, watchers,
    setValue: (next: typeof value) => { value = next },
  }
}

/** Minimal ServerResponse double recording status/headers/body. */
interface FakeRes {
  status: number
  headers: Record<string, string>
  body: string
  writeHead(status: number, headers?: Record<string, string>): FakeRes
  end(body?: string | Buffer): void
}

function fakeRes(): FakeRes {
  return {
    status: 0,
    headers: {},
    body: '',
    writeHead(status: number, headers: Record<string, string> = {}): FakeRes {
      this.status = status
      this.headers = headers
      return this
    },
    end(body?: string | Buffer): void { this.body = String(body ?? '') },
  }
}

describe('ui-anime-theme host half', () => {
  it('registers the durable section, serves the read + write routes, and runs change hooks', async () => {
    const b = bench()
    const fiber = b.ctx.plugin({ apply })
    await fiber.await()
    expect(b.register).toHaveBeenCalledWith(
      settingsNamespace(ANIME_THEME_NAMESPACE),
      AnimeThemeSettingsSchema,
      expect.any(Object),
    )
    // Both the state read and the settings write routes are mounted.
    expect(b.routes.has('/api/ui-anime-theme/state')).toBe(true)
    expect(b.routes.has('/api/ui-anime-theme/set-section')).toBe(true)
    // The state route serves the authoritative host section.
    const stateRoute = b.routes.get('/api/ui-anime-theme/state')!
    const res = fakeRes()
    void stateRoute.handler({ method: 'GET' } as unknown as IncomingMessage, res as unknown as ServerResponse)
    const parsed = JSON.parse(res.body) as { ok: boolean; section: { sidebarColor: string } }
    expect(parsed.ok).toBe(true)
    expect(parsed.section.sidebarColor).toBe(DEFAULT_ANIME_THEME_SETTINGS.sidebarColor)
    // Simulate settings round-trips (region tint/depth edits).
    b.setValue({ ...DEFAULT_ANIME_THEME_SETTINGS, sidebarAlpha: 60 })
    for (const watch of b.watchers) watch()
    b.setValue({ ...DEFAULT_ANIME_THEME_SETTINGS, enabled: false })
    for (const watch of b.watchers) watch()
    await fiber.dispose()
    expect(b.routes.size).toBe(0)
  })
})

