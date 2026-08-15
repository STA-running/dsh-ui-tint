/**
 * Custom theme settings-row store: a mirror of the durable section. The
 * plugin's apply-world poll listener is the only writer; the row component
 * reads via props.useStore.
 */
import { defineStore, type EngineStoreHandle } from '@deepseek-ai/dsh-client-runtime/client'
import { DEFAULT_ANIME_THEME_SETTINGS, type AnimeThemeSettings } from '../theme-settings.ts'

/** Store state mirrored from the section. */
export interface AnimeThemeRowState {
  /** Durable section fields (selection state reads these). */
  section: AnimeThemeSettings
  /** Section source revision; -1 until first sync. */
  revision: number
}

/** Declared action shape giving the exported factory a stable return type. */
export type AnimeThemeRowActions = {
  sync: (draft: AnimeThemeRowState, section: AnimeThemeSettings, revision: number) => void
}

/**
 * Declares the custom theme row state and write surface.
 * @returns the store handle.
 */
export function createAnimeThemeRowStore(): EngineStoreHandle<AnimeThemeRowState, AnimeThemeRowActions> {
  return defineStore({
    init: (): AnimeThemeRowState => ({
      section: { ...DEFAULT_ANIME_THEME_SETTINGS },
      revision: -1,
    }),
    actions: {
      sync: (draft, section, revision) => {
        if (revision <= draft.revision) return
        draft.section = section
        draft.revision = revision
      },
    },
  })
}
