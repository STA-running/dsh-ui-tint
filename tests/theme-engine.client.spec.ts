/** Pure engine math: color parsing, tint derivation, per-scheme adaptation,
 * and the per-region override composition. */
import { describe, expect, it } from 'vitest'
import {
  adaptiveColor, buildOverrides, clampAlpha, clampChannel, hslToCss, parseColor, rgbToHsl, tinted,
} from '../src/client/theme-engine.ts'
import { DEFAULT_ANIME_THEME_SETTINGS } from '../src/theme-settings.ts'
import type { AnimeThemeSettings } from '../src/theme-settings.ts'

const SECTION: AnimeThemeSettings = {
  ...DEFAULT_ANIME_THEME_SETTINGS,
  sidebarColor: '#0a1628', sidebarAlpha: 50, sidebarBrightness: 100,
  chatColor: '#ffffff', chatAlpha: 25, chatBrightness: 90,
  inputColor: 'rgb(16, 32, 58)', inputAlpha: 0, inputBrightness: 120,
}

describe('parseColor', () => {
  it('parses 3- and 6-digit hex and rgb() forms', () => {
    expect(parseColor('#abc')).toEqual({ r: 170, g: 187, b: 204 })
    expect(parseColor('#0a1628')).toEqual({ r: 10, g: 22, b: 40 })
    expect(parseColor('rgb(16, 32, 58)')).toEqual({ r: 16, g: 32, b: 58 })
    expect(parseColor('rgba(16, 32, 58, 0.5)')).toEqual({ r: 16, g: 32, b: 58 })
  })

  it('rejects unparseable input', () => {
    expect(parseColor('var(--x)')).toBeUndefined()
    expect(parseColor('#zzz')).toBeUndefined()
    expect(parseColor('')).toBeUndefined()
  })
})

describe('clampChannel / clampAlpha', () => {
  it('clamps channels and defaults invalid values', () => {
    expect(clampChannel(0)).toBe(0)
    expect(clampChannel(255)).toBe(255)
    expect(clampChannel(300)).toBe(255)
    expect(clampChannel(-10)).toBe(0)
    expect(clampChannel(Number.NaN)).toBe(0)
    expect(clampAlpha(0.3)).toBe(0.3)
    expect(clampAlpha(Number.NaN)).toBe(1)
  })
})

describe('tinted', () => {
  it('scales brightness and applies translucency alpha', () => {
    // #ffffff at 90% brightness = 229.5 → 230 per channel; alpha 25% → 0.75.
    expect(tinted('#ffffff', 25, 90)).toBe('rgba(230, 230, 230, 0.75)')
    // rgb() input at 120% brightness clamps to 255; alpha 0 → 1.
    expect(tinted('rgb(16, 32, 58)', 0, 120)).toBe('rgba(19, 38, 70, 1)')
    // Hex at 50% alpha.
    expect(tinted('#0a1628', 50, 100)).toBe('rgba(10, 22, 40, 0.5)')
  })

  it('keeps unparseable colors verbatim and defaults a non-finite brightness', () => {
    expect(tinted('var(--x)', 25, 100)).toBe('var(--x)')
    expect(tinted('#ffffff', 0, Number.NaN)).toBe('rgba(255, 255, 255, 1)')
  })
})

describe('rgbToHsl / hslToCss', () => {
  it('round-trips primaries and grays', () => {
    expect(rgbToHsl(255, 0, 0)).toEqual({ h: 0, s: 1, l: 0.5 })
    expect(rgbToHsl(255, 255, 255)).toEqual({ h: 0, s: 0, l: 1 })
    expect(rgbToHsl(0, 0, 0)).toEqual({ h: 0, s: 0, l: 0 })
    expect(hslToCss(0, 1, 0.5)).toBe('rgb(255, 0, 0)')
    expect(hslToCss(0, 0, 0.16)).toBe('rgb(41, 41, 41)')
  })

  it('covers every hue sector and the red-max wrap-around', () => {
    // Red max with g < b wraps the hue (the +6 arm).
    const wrapped = rgbToHsl(255, 0, 128)
    expect(wrapped.h).toBeCloseTo(330, 0)
    expect(wrapped.s).toBe(1)
    expect(wrapped.l).toBe(0.5)
    // Green and blue max sectors.
    expect(rgbToHsl(0, 255, 0).h).toBe(120)
    expect(rgbToHsl(0, 0, 255).h).toBe(240)
    // The remaining hue sectors of hslToCss.
    expect(hslToCss(120, 1, 0.5)).toBe('rgb(0, 255, 0)')
    expect(hslToCss(180, 1, 0.5)).toBe('rgb(0, 255, 255)')
    expect(hslToCss(240, 1, 0.5)).toBe('rgb(0, 0, 255)')
    expect(hslToCss(300, 1, 0.5)).toBe('rgb(255, 0, 255)')
    expect(hslToCss(60, 1, 0.5)).toBe('rgb(255, 255, 0)')
  })
})

describe('adaptiveColor', () => {
  it('lifts dark colors on the light scheme and keeps readable colors untouched', () => {
    // Dark navy: lifted to a pale tint of the same hue.
    expect(adaptiveColor('#0a1628', 'light')).toBe('rgb(233, 236, 241)')
    // Already-light white passes through unchanged.
    expect(adaptiveColor('#ffffff', 'light')).toBe('rgb(255, 255, 255)')
  })

  it('drops light colors on the dark scheme and keeps readable colors untouched', () => {
    // White: dropped to a deep neutral.
    expect(adaptiveColor('#ffffff', 'dark')).toBe('rgb(41, 41, 41)')
    // Already-dark navy passes through unchanged.
    expect(adaptiveColor('#0a1628', 'dark')).toBe('rgb(10, 22, 40)')
  })

  it('raises saturation and pulls back toward the original as vividness rises', () => {
    // Dark navy on light at 70% vividness: a rich saturated blue, not a gray.
    expect(adaptiveColor('#0a1628', 'light', 70)).toBe('rgb(118, 154, 207)')
    // White on light at 70%: a slight creamy deepening, still pale.
    expect(adaptiveColor('#ffffff', 'light', 70)).toBe('rgb(234, 234, 234)')
    // White on dark at 70%: lifted from near-black toward a mid neutral.
    expect(adaptiveColor('#ffffff', 'dark', 70)).toBe('rgb(116, 116, 116)')
    // A non-finite vividness defaults to the baseline.
    expect(adaptiveColor('#0a1628', 'light', Number.NaN)).toBe('rgb(233, 236, 241)')
  })

  it('keeps unparseable colors verbatim', () => {
    expect(adaptiveColor('var(--x)', 'dark')).toBe('var(--x)')
  })
})

describe('buildOverrides', () => {
  it('paints one adapted tinted token per region, per scheme', () => {
    const overrides = buildOverrides(SECTION)
    // Dark sidebar color: lifted pale on light, original on dark.
    expect(overrides['--dsw-specific-sidebar-fill']).toEqual({
      light: 'rgba(233, 236, 241, 0.5)',
      dark: 'rgba(10, 22, 40, 0.5)',
    })
    // Light chat color: original on light, dropped deep on dark.
    expect(overrides['--dsw-alias-bg-base']).toEqual({
      light: 'rgba(230, 230, 230, 0.75)',
      dark: 'rgba(37, 37, 37, 0.75)',
    })
    // Only the three region tokens appear.
    expect(Object.keys(overrides)).toEqual([
      '--dsw-specific-sidebar-fill',
      '--dsw-alias-bg-base',
      '--dsw-specific-input-major',
    ])
  })
})
