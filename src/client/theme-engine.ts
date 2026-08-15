/**
 * Pure custom-theme engine helpers: parse CSS colors, derive one region's
 * tinted value from its color + translucency + brightness, and build the
 * `overrideTokens` layer that paints the three main-frame regions. DOM-free
 * so the tint math is unit-testable.
 * @module @deepseek-ai/dsh-client-ui-anime-theme/client/theme-engine
 */

import type { ThemeTokenOverrides } from '@deepseek-ai/dsh-client-ui-theme/client'
import { THEME_REGIONS, type AnimeThemeSettings, type ThemeRegion } from '../theme-settings.ts'

/** The alias token each region paints (light and dark share the tint). */
export const REGION_TOKENS: Readonly<Record<ThemeRegion, string>> = {
  sidebar: '--dsw-specific-sidebar-fill',
  chat: '--dsw-alias-bg-base',
  input: '--dsw-specific-input-major',
}

/** One parsed RGB color. */
export interface RgbColor {
  /** Red channel, 0–255. */
  r: number
  /** Green channel, 0–255. */
  g: number
  /** Blue channel, 0–255. */
  b: number
}

/** Parse a #rgb / #rrggbb / rgb() / rgba() color into channels.
 * @param color - the CSS color to parse.
 * @returns the channels, or undefined when unparseable.
 */
export function parseColor(color: string): RgbColor | undefined {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim())
  if (hex !== null) {
    const raw = hex[1]
    /* v8 ignore next -- the regex guarantees capture group 1 exists */
    if (raw === undefined) return undefined
    const full = raw.length === 3
      ? raw.split('').map(ch => ch + ch).join('')
      : raw
    return {
      r: Number.parseInt(full.slice(0, 2), 16),
      g: Number.parseInt(full.slice(2, 4), 16),
      b: Number.parseInt(full.slice(4, 6), 16),
    }
  }
  const rgb = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*[\d.]+)?\s*\)$/i.exec(color.trim())
  if (rgb !== null) {
    // The regex guarantees capture groups 1–3; the ?? fallback is defensive.
    /* v8 ignore next 3 -- regex-matched groups always exist */
    return {
      r: clampChannel(Number.parseInt(rgb[1] ?? '0', 10)),
      g: clampChannel(Number.parseInt(rgb[2] ?? '0', 10)),
      b: clampChannel(Number.parseInt(rgb[3] ?? '0', 10)),
    }
  }
  return undefined
}

/** Clamp one channel to 0–255.
 * @param value - the raw channel value.
 * @returns the clamped channel.
 */
export function clampChannel(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.min(255, Math.max(0, Math.round(value)))
}

/** Clamp a percent alpha to [0, 1], defaulting invalid values to 1.
 * @param alpha - the alpha to clamp.
 * @returns the clamped alpha in [0, 1].
 */
export function clampAlpha(alpha: number): number {
  return Number.isFinite(alpha) ? Math.min(1, Math.max(0, alpha)) : 1
}

/**
 * Derive one region's painted value from its tuning: parse the color, scale
 * each channel by the brightness percent, and apply the translucency alpha
 * (alpha percent maps to `1 - alpha/100`). Unparseable colors fall back to the
 * untouched string so the UI never renders a blank region.
 * @param color - the region color (#rrggbb, #rgb, rgb(), or rgba()).
 * @param alphaPercent - translucency, 0–100 (0 = opaque).
 * @param brightnessPercent - brightness, 80–130.
 * @returns the painted CSS color.
 */
export function tinted(color: string, alphaPercent: number, brightnessPercent: number): string {
  const parsed = parseColor(color)
  if (parsed === undefined) return color
  const brightnessScale = Number.isFinite(brightnessPercent) ? brightnessPercent / 100 : 1
  const r = clampChannel(parsed.r * brightnessScale)
  const g = clampChannel(parsed.g * brightnessScale)
  const b = clampChannel(parsed.b * brightnessScale)
  const alpha = clampAlpha(1 - alphaPercent / 100)
  return `rgba(${String(r)}, ${String(g)}, ${String(b)}, ${String(alpha)})`
}

/**
 * Adapt one region color to a color scheme and the tint-depth (vividness)
 * strength so text stays readable and the tint stays vivid. A dark color on
 * the light scheme is lifted to a pale tint of the same hue, a light color on
 * the dark scheme is dropped to a deep tint of the same hue; higher
 * vividness raises the saturation and pulls the tint back toward the user's
 * original color, so the tint reads richer and more pronounced instead of
 * fading to gray. Colors already readable on the scheme only gain saturation
 * and a slight deepening.
 * @param color - the user-picked region color.
 * @param scheme - the target color scheme.
 * @param vividPercent - tint depth (vividness), 0–100 (0 = scheme baseline, 100 = most vivid).
 * @returns the adapted CSS color (or the input when unparseable).
 */
export function adaptiveColor(color: string, scheme: 'light' | 'dark', vividPercent = 0): string {
  const parsed = parseColor(color)
  if (parsed === undefined) return color
  const { h, s, l } = rgbToHsl(parsed.r, parsed.g, parsed.b)
  const v = Number.isFinite(vividPercent) ? clampAlpha(vividPercent / 100) : 0
  // Readable-as-is colors: boost saturation (relative, so grays stay gray)
  // and deepen slightly with vividness.
  if ((scheme === 'light' && l >= 0.6) || (scheme === 'dark' && l <= 0.35)) {
    const sOut = Math.min(1, s * (1 + 0.8 * v))
    const lOut = l * (1 - 0.12 * v)
    return hslToCss(h, sOut, lOut)
  }
  // Scheme-conflicting colors: adapt, then pull toward the original as
  // vividness rises (saturation recovers first, brightness halfway back).
  if (scheme === 'light') {
    const sOut = s * 0.35 + s * 0.65 * v
    const lOut = 0.93 + (l - 0.93) * 0.5 * v
    return hslToCss(h, sOut, lOut)
  }
  const sOut = s * 0.4 + s * 0.6 * v
  const lOut = 0.16 + (l - 0.16) * 0.5 * v
  return hslToCss(h, sOut, lOut)
}

/** Convert RGB channels to HSL (h in degrees, s/l in [0, 1]).
 * @param r - red channel.
 * @param g - green channel.
 * @param b - blue channel.
 * @returns the HSL triple.
 */
export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  if (max === min) return { h: 0, s: 0, l }
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h: number
  if (max === rn) {
    h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60
  } else if (max === gn) {
    h = ((bn - rn) / d + 2) * 60
  } else {
    h = ((rn - gn) / d + 4) * 60
  }
  return { h, s, l }
}

/** Convert an HSL triple to a CSS rgb() string (s/l in [0, 1]).
 * @param h - hue in degrees.
 * @param s - saturation.
 * @param l - lightness.
 * @returns the CSS color.
 */
export function hslToCss(h: number, s: number, l: number): string {
  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = l - c / 2
  let r = 0
  let g = 0
  let b = 0
  if (h < 60) {
    r = c
    g = x
  } else if (h < 120) {
    r = x
    g = c
  } else if (h < 180) {
    g = c
    b = x
  } else if (h < 240) {
    g = x
    b = c
  } else if (h < 300) {
    r = x
    b = c
  } else {
    r = c
    b = x
  }
  return `rgb(${String(Math.round((r + m) * 255))}, ${String(Math.round((g + m) * 255))}, ${String(Math.round((b + m) * 255))})`
}

/**
 * Build the `overrideTokens` layer for one section: each region's painted tint
 * on its alias token, adapted per color scheme so the scheme's own text stays
 * readable on the tint (light scheme lifts dark colors, dark scheme drops
 * light colors).
 * @param section - the durable custom-theme section.
 * @returns the override layer; one token per region.
 */
export function buildOverrides(section: AnimeThemeSettings): ThemeTokenOverrides {
  const overrides: ThemeTokenOverrides = {}
  for (const region of THEME_REGIONS) {
    const token = REGION_TOKENS[region]
    const color = section[`${region}Color`]
    const alpha = section[`${region}Alpha`]
    const brightness = section[`${region}Brightness`]
    const tintDepth = section.tintDepth
    overrides[token] = {
      light: tinted(adaptiveColor(color, 'light', tintDepth), alpha, brightness),
      dark: tinted(adaptiveColor(color, 'dark', tintDepth), alpha, brightness),
    }
  }
  return overrides
}
