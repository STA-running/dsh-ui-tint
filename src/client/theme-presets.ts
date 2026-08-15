/**
 * Ready-made region-tint presets: one click applies a full three-region color
 * set plus the tint-depth strength that makes the preset read best. Pink and
 * mint are pale (depth 0 keeps the scheme baseline); coder-dark carries a high
 * depth so its charcoal tint stays visible on the light scheme too.
 * @module @deepseek-ai/dsh-client-ui-anime-theme/client/theme-presets
 */

import type { AnimeThemeKey } from './locales.ts'

/** One preset: identity, label, the three region colors, and its tint depth. */
export interface ThemePreset {
  /** Stable preset id. */
  id: string
  /** Locale key for the preset button label. */
  labelKey: AnimeThemeKey
  /** Sidebar region color. */
  sidebarColor: string
  /** Chat region color. */
  chatColor: string
  /** Input region color. */
  inputColor: string
  /** Tint-depth strength, 0–100. */
  tintDepth: number
}

/** Shipped presets in button order. */
export const THEME_PRESETS: readonly ThemePreset[] = [
  {
    id: 'pink',
    labelKey: 'preset.pink',
    sidebarColor: '#ffe9ef',
    chatColor: '#fff5f8',
    inputColor: '#ffffff',
    tintDepth: 0,
  },
  {
    id: 'mint',
    labelKey: 'preset.mint',
    sidebarColor: '#e2f6ed',
    chatColor: '#f1fbf6',
    inputColor: '#ffffff',
    tintDepth: 0,
  },
  {
    id: 'coder',
    labelKey: 'preset.coder',
    sidebarColor: '#1e2228',
    chatColor: '#14171b',
    inputColor: '#23272d',
    tintDepth: 70,
  },
]
