/**
 * Custom theme settings row registered into the General section item slot:
 * a master switch that expands the tuning surface, ready-made tint presets,
 * one tintable region per main-frame area (sidebar / chat / input), each with
 * a color picker, a translucency slider, and a brightness slider, plus the
 * global panel depth slider and a reset button. Selection reads the mirrored
 * durable section; every action writes the section.
 */
import clsx from 'clsx'
import type { PropsLocale, PropsRuntime, PropsStore } from '@deepseek-ai/dsh-client-ui-slots'
import type { AnimeThemeSettings } from '../theme-settings.ts'
import { THEME_PRESETS, type ThemePreset } from './theme-presets.ts'
import type { AnimeThemeKey } from './locales.ts'
import type { createAnimeThemeRowStore } from './theme-store.ts'
import type {} from '@deepseek-ai/dsh-client-ui-settings/client'
import css from './AnimeThemeRow.module.css'

/** Injected business face: field writes, the preset apply, and the wholesale reset. */
export interface AnimeThemeRowInjected {
  /** Persist one durable section field through the host write route. */
  setField: (field: keyof AnimeThemeSettings, value: AnimeThemeSettings[keyof AnimeThemeSettings]) => void
  /** Apply one preset's three region colors. */
  applyPreset: (preset: ThemePreset) => void
  /** Restore every field to its default. */
  reset: () => void
}

/** Full component props: runtime share + store share + locale seat + injected face. */
export type AnimeThemeRowComponentProps =
  PropsRuntime<'settings.general.item'> & PropsStore<ReturnType<typeof createAnimeThemeRowStore>>
  & PropsLocale<'ui-anime-theme'> & AnimeThemeRowInjected

/** One tintable region's field triple (typed so the row reads exact values). */
interface RegionRowDef {
  titleKey: AnimeThemeKey
  colorField: 'sidebarColor' | 'chatColor' | 'inputColor'
  alphaField: 'sidebarAlpha' | 'chatAlpha' | 'inputAlpha'
  brightnessField: 'sidebarBrightness' | 'chatBrightness' | 'inputBrightness'
}

/** Region rows in display order. */
const REGION_ROWS: readonly RegionRowDef[] = [
  { titleKey: 'region.sidebar', colorField: 'sidebarColor', alphaField: 'sidebarAlpha', brightnessField: 'sidebarBrightness' },
  { titleKey: 'region.chat', colorField: 'chatColor', alphaField: 'chatAlpha', brightnessField: 'chatBrightness' },
  { titleKey: 'region.input', colorField: 'inputColor', alphaField: 'inputAlpha', brightnessField: 'inputBrightness' },
]

/** Translucency slider bounds (percent). */
const ALPHA_MIN = 0
const ALPHA_MAX = 100

/** Brightness slider bounds (percent of the picked color). */
const BRIGHTNESS_MIN = 80
const BRIGHTNESS_MAX = 130

/**
 * Render the custom theme row. The tuning surface expands only while the
 * master switch is on; off shows the title + switch alone.
 * @param props - composed slot props.
 * @returns the row element tree.
 */
export function AnimeThemeRow({
  t, useStore, setField, applyPreset, reset,
}: AnimeThemeRowComponentProps) {
  const { section } = useStore(state => state)

  return (
    <div className={css.group}>
      <div className={css.head}>
        <div className={css.title}>{t('settings.title')}</div>
        <label className={css.enable}>
          <input
            type="checkbox"
            checked={section.enabled}
            onChange={(event) => { setField('enabled', event.target.checked) }}
          />
          {t('row.enabled')}
        </label>
      </div>

      {!section.enabled && <div className={css.hint}>{t('row.hint')}</div>}

      {section.enabled && (
        <>
          <div className={css.presetRow}>
            <div className={css.presetLabel}>{t('row.presets')}</div>
            {THEME_PRESETS.map(preset => (
              <button
                key={preset.id}
                type="button"
                className={css.presetPill}
                onClick={() => { applyPreset(preset) }}
              >
                {t(preset.labelKey)}
              </button>
            ))}
          </div>

          {REGION_ROWS.map(row => (
            <div key={row.colorField} className={css.region}>
              <div className={css.regionHead}>
                <div className={css.regionTitle}>{t(row.titleKey)}</div>
                <input
                  type="color"
                  className={css.colorInput}
                  value={section[row.colorField]}
                  onChange={(event) => { setField(row.colorField, event.target.value) }}
                  aria-label={t(row.titleKey)}
                />
              </div>
              <div className={css.sliderRow}>
                <div className={css.sliderLabel}>{t('row.transparency')}</div>
                <input
                  type="range"
                  min={ALPHA_MIN}
                  max={ALPHA_MAX}
                  step={1}
                  value={section[row.alphaField]}
                  onChange={(event) => { setField(row.alphaField, Number(event.target.value)) }}
                />
                <div className={css.sliderValue}>{String(section[row.alphaField])}</div>
              </div>
              <div className={css.sliderRow}>
                <div className={css.sliderLabel}>{t('row.brightness')}</div>
                <input
                  type="range"
                  min={BRIGHTNESS_MIN}
                  max={BRIGHTNESS_MAX}
                  step={1}
                  value={section[row.brightnessField]}
                  onChange={(event) => { setField(row.brightnessField, Number(event.target.value)) }}
                />
                <div className={css.sliderValue}>{String(section[row.brightnessField])}</div>
              </div>
            </div>
          ))}

          <div className={css.sliderRow}>
            <div className={css.sliderLabel}>{t('row.tintDepth')}</div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={section.tintDepth}
              onChange={(event) => { setField('tintDepth', Number(event.target.value)) }}
            />
            <div className={css.sliderValue}>{String(section.tintDepth)}</div>
          </div>

          <div className={css.sliderRow}>
            <div className={css.sliderLabel}>{t('row.depth')}</div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={section.depth}
              onChange={(event) => { setField('depth', Number(event.target.value)) }}
            />
            <div className={css.sliderValue}>{String(section.depth)}</div>
          </div>

          <button
            type="button"
            className={clsx(css.resetButton)}
            onClick={() => { reset() }}
          >
            {t('row.reset')}
          </button>
        </>
      )}
    </div>
  )
}
