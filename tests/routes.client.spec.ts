/** ui-anime-theme settings routes: the state read and the set-section write. */
import type { IncomingMessage, ServerResponse } from 'node:http'
import { Context } from '@deepseek-ai/cordis'
import { describe, expect, it, vi } from 'vitest'
import { makeThemeRoutes } from '../src/routes.ts'
import { ANIME_THEME_NAMESPACE, DEFAULT_ANIME_THEME_SETTINGS, type AnimeThemeSettings } from '../src/theme-settings.ts'

/** Minimal ServerResponse double recording status/headers/body. */
interface FakeRes {
  status: number
  headers: Record<string, string>
  body: string
  writeHead(status: number, headers?: Record<string, string>): FakeRes
  end(body?: string | Buffer): void
}

/** Minimal IncomingMessage double emitting a JSON body on data/end. */
interface FakeReq {
  method: string
  url: string
  listeners: Record<string, ((...args: unknown[]) => void)[]>
  on(event: string, cb: (arg: unknown) => void): FakeReq
  destroy(): void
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
    end(body?: string | Buffer): void {
      this.body = String(body ?? '')
    },
  }
}

function fakeReq(method: string, url: string, body?: unknown): FakeReq {
  const req: FakeReq = {
    method,
    url,
    listeners: {},
    on(event: string, cb: (arg: unknown) => void): FakeReq {
      ;(this.listeners[event] ??= []).push(cb)
      return this
    },
    destroy(): void {},
  }
  if (body !== undefined) {
    // A string body is sent verbatim (invalid JSON triggers the 400 path).
    const payload = typeof body === 'string' ? Buffer.from(body) : Buffer.from(JSON.stringify(body))
    queueMicrotask(() => {
      for (const cb of req.listeners.data ?? []) cb(payload.subarray(0, payload.length))
    })
  }
  // 'end' always fires so body-less POSTs resolve the empty section.
  queueMicrotask(() => {
    for (const cb of req.listeners.end ?? []) cb()
  })
  return req
}

function route(ctx: Context, path: string) {
  return makeThemeRoutes(ctx, () => ({ ...DEFAULT_ANIME_THEME_SETTINGS }))
    .find(candidate => candidate.kind === 'exact' && candidate.path === path)!
}

/** Invoke a route handler against the doubles, ignoring its settlement. */
function invoke(handler: (req: IncomingMessage, res: ServerResponse) => void | Promise<void>, req: FakeReq, res: FakeRes): void {
  void handler(req as unknown as IncomingMessage, res as unknown as ServerResponse)
}

/** Parse one double body as JSON. */
function parseBody<T>(res: FakeRes, _type?: T): T {
  return JSON.parse(res.body) as T
}

describe('ui-anime-theme set-section route', () => {
  it('serves the current section on GET state', () => {
    const ctx = new Context()
    const res = fakeRes()
    invoke(route(ctx, '/api/ui-anime-theme/state').handler, fakeReq('GET', '/api/ui-anime-theme/state'), res)
    expect(res.status).toBe(200)
    const body = parseBody<{ ok: boolean; section: AnimeThemeSettings }>(res)
    expect(body.ok).toBe(true)
    expect(body.section.sidebarAlpha).toBe(DEFAULT_ANIME_THEME_SETTINGS.sidebarAlpha)
  })

  it('answers 405 to a POST on the state route', () => {
    const ctx = new Context()
    const res = fakeRes()
    invoke(route(ctx, '/api/ui-anime-theme/state').handler, fakeReq('POST', '/api/ui-anime-theme/state'), res)
    expect(res.status).toBe(405)
  })

  it('drives the settings service in-process on a valid write', async () => {
    const ctx = new Context()
    const update = vi.fn(async () => {})
    ctx.provide('settings', { update } as never)
    const res = fakeRes()
    invoke(route(ctx, '/api/ui-anime-theme/set-section').handler, fakeReq('POST', '/api/ui-anime-theme/set-section', { field: 'sidebarColor', value: '#123456' }), res)
    await new Promise(resolve => setTimeout(resolve, 5))
    expect(update).toHaveBeenCalledWith(ANIME_THEME_NAMESPACE, { sidebarColor: '#123456' })
    expect(parseBody<{ ok: boolean }>(res)).toEqual({ ok: true })
  })

  it('answers 405 to a GET and 400 to a malformed body', async () => {
    const ctx = new Context()
    const update = vi.fn(async () => {})
    ctx.provide('settings', { update } as never)
    const wrong = fakeRes()
    invoke(route(ctx, '/api/ui-anime-theme/set-section').handler, fakeReq('GET', '/api/ui-anime-theme/set-section'), wrong)
    expect(wrong.status).toBe(405)
    const bad = fakeRes()
    invoke(route(ctx, '/api/ui-anime-theme/set-section').handler, fakeReq('POST', '/api/ui-anime-theme/set-section', 'not-json'), bad)
    await new Promise(resolve => setTimeout(resolve, 5))
    expect(bad.status).toBe(400)
    expect(parseBody<{ ok: boolean }>(bad)).toMatchObject({ ok: false })
  })

  it('rejects unknown or missing fields without touching settings', async () => {
    const ctx = new Context()
    const update = vi.fn(async () => {})
    ctx.provide('settings', { update } as never)
    // An empty body resolves the empty section → field missing.
    const empty = fakeRes()
    invoke(route(ctx, '/api/ui-anime-theme/set-section').handler, fakeReq('POST', '/api/ui-anime-theme/set-section'), empty)
    await new Promise(resolve => setTimeout(resolve, 5))
    expect(parseBody<{ ok: boolean; error: string }>(empty)).toMatchObject({ ok: false, error: 'invalid-field' })
    // A field outside the writable list is refused.
    const unknown = fakeRes()
    invoke(route(ctx, '/api/ui-anime-theme/set-section').handler, fakeReq('POST', '/api/ui-anime-theme/set-section', { field: 'nope', value: 1 }), unknown)
    await new Promise(resolve => setTimeout(resolve, 5))
    expect(parseBody<{ ok: boolean; error: string }>(unknown)).toMatchObject({ ok: false, error: 'invalid-field' })
    // A non-object scalar resolves the empty section too.
    const scalar = fakeRes()
    invoke(route(ctx, '/api/ui-anime-theme/set-section').handler, fakeReq('POST', '/api/ui-anime-theme/set-section', 42), scalar)
    await new Promise(resolve => setTimeout(resolve, 5))
    expect(parseBody<{ ok: boolean }>(scalar)).toMatchObject({ ok: false })
    expect(update).not.toHaveBeenCalled()
  })

  it('answers settings-absent while the settings service is unavailable', async () => {
    const ctx = new Context()
    const res = fakeRes()
    invoke(route(ctx, '/api/ui-anime-theme/set-section').handler, fakeReq('POST', '/api/ui-anime-theme/set-section', { field: 'sidebarColor', value: '#123456' }), res)
    await new Promise(resolve => setTimeout(resolve, 5))
    expect(parseBody<{ ok: boolean; error: string }>(res)).toMatchObject({ ok: false, error: 'settings-absent' })
  })

  it('surfaces a settings write failure as ok:false', async () => {
    const ctx = new Context()
    const update = vi.fn(async () => { throw new Error('settings-down') })
    ctx.provide('settings', { update } as never)
    const res = fakeRes()
    invoke(route(ctx, '/api/ui-anime-theme/set-section').handler, fakeReq('POST', '/api/ui-anime-theme/set-section', { field: 'sidebarColor', value: '#123456' }), res)
    await new Promise(resolve => setTimeout(resolve, 5))
    expect(parseBody<{ ok: boolean; error: string }>(res)).toEqual({ ok: false, error: 'settings-down' })
  })

  it('coerces a non-Error write failure into its message', async () => {
    const ctx = new Context()
    const update = vi.fn(async () => { throw 'raw-failure' })
    ctx.provide('settings', { update } as never)
    const res = fakeRes()
    invoke(route(ctx, '/api/ui-anime-theme/set-section').handler, fakeReq('POST', '/api/ui-anime-theme/set-section', { field: 'sidebarColor', value: '#123456' }), res)
    await new Promise(resolve => setTimeout(resolve, 5))
    expect(parseBody<{ ok: boolean; error: string }>(res)).toEqual({ ok: false, error: 'raw-failure' })
  })
})
