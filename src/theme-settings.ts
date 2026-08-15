/** Durable ui-anime-theme settings shared by the Host section and the browser scope. */

import z from '@deepseek-ai/schemastery'

/** Settings namespace owned by the custom theme plugin. */
export const ANIME_THEME_NAMESPACE = 'ui-anime-theme'

/** The three main-frame regions the surface can tint independently. */
export const THEME_REGIONS = ['sidebar', 'chat', 'input'] as const

/** One tintable region key. */
export type ThemeRegion = typeof THEME_REGIONS[number]

/** Region tuning bounds shared by the schema and the runtime clamps. */
export const REGION_ALPHA_MAX = 100
/** Largest region brightness, percent. */
export const REGION_BRIGHTNESS_MIN = 80
/** Smallest region brightness, percent. */
export const REGION_BRIGHTNESS_MAX = 130
/** Largest tint depth (color darkening strength), percent. */
export const TINT_DEPTH_MAX = 100

/** Durable custom-theme section. */
export interface AnimeThemeSettings {
  /** Master switch for the whole custom theme surface. */
  enabled: boolean
  /** Sidebar region tint color. */
  sidebarColor: string
  /** Sidebar region translucency, 0–100 (0 = opaque). */
  sidebarAlpha: number
  /** Sidebar region brightness, 80–130%. */
  sidebarBrightness: number
  /** Chat region tint color. */
  chatColor: string
  /** Chat region translucency, 0–100 (0 = opaque). */
  chatAlpha: number
  /** Chat region brightness, 80–130%. */
  chatBrightness: number
  /** Input region tint color. */
  inputColor: string
  /** Input region translucency, 0–100 (0 = opaque). */
  inputAlpha: number
  /** Input region brightness, 80–130%. */
  inputBrightness: number
  /** Tint depth: color darkening strength, 0–100 (0 = scheme baseline, 100 = deepest). */
  tintDepth: number
  /** Surface depth (backdrop blur/saturation intensity), 0–100. */
  depth: number
}

/** Default section value; also the composition `base` layer. */
export const DEFAULT_ANIME_THEME_SETTINGS: AnimeThemeSettings = {
  enabled: true,
  sidebarColor: '#eef1f5',
  sidebarAlpha: 0,
  sidebarBrightness: 100,
  chatColor: '#ffffff',
  chatAlpha: 0,
  chatBrightness: 100,
  inputColor: '#ffffff',
  inputAlpha: 0,
  inputBrightness: 100,
  tintDepth: 0,
  depth: 20,
}

/** CSS color values the row color pickers produce (#rrggbb). */
const COLOR_PATTERN = /^#[0-9a-f]{6}$/i

/** Durable section schema; also the wire envelope the browser scope validates against. */
export const AnimeThemeSettingsSchema: z<AnimeThemeSettings> = z.object({
  enabled: z.boolean().default(true),
  sidebarColor: z.string().pattern(COLOR_PATTERN).default('#eef1f5'),
  sidebarAlpha: z.number().min(0).max(REGION_ALPHA_MAX).default(0),
  sidebarBrightness: z.number().min(REGION_BRIGHTNESS_MIN).max(REGION_BRIGHTNESS_MAX).default(100),
  chatColor: z.string().pattern(COLOR_PATTERN).default('#ffffff'),
  chatAlpha: z.number().min(0).max(REGION_ALPHA_MAX).default(0),
  chatBrightness: z.number().min(REGION_BRIGHTNESS_MIN).max(REGION_BRIGHTNESS_MAX).default(100),
  inputColor: z.string().pattern(COLOR_PATTERN).default('#ffffff'),
  inputAlpha: z.number().min(0).max(REGION_ALPHA_MAX).default(0),
  inputBrightness: z.number().min(REGION_BRIGHTNESS_MIN).max(REGION_BRIGHTNESS_MAX).default(100),
  tintDepth: z.number().min(0).max(TINT_DEPTH_MAX).default(0),
  depth: z.number().min(0).max(100).default(20),
})
