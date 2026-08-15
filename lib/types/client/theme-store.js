/**
 * Custom theme settings-row store: a mirror of the durable section. The
 * plugin's apply-world poll listener is the only writer; the row component
 * reads via props.useStore.
 */
import { defineStore } from '@deepseek-ai/dsh-client-runtime/client';
import { DEFAULT_ANIME_THEME_SETTINGS } from "../theme-settings.js";
/**
 * Declares the custom theme row state and write surface.
 * @returns the store handle.
 */
export function createAnimeThemeRowStore() {
    return defineStore({
        init: () => ({
            section: { ...DEFAULT_ANIME_THEME_SETTINGS },
            revision: -1,
        }),
        actions: {
            sync: (draft, section, revision) => {
                if (revision <= draft.revision)
                    return;
                draft.section = section;
                draft.revision = revision;
            },
        },
    });
}
//# sourceMappingURL=theme-store.js.map