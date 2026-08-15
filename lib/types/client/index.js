/**
 * Custom theme engine browser half. Stacks the user's per-region tints
 * (sidebar / chat / input: color + translucency + brightness) on the active
 * palette through `ctx.theme.overrideTokens`, drives the `#root` depth rule,
 * persists everything through the host write route, and seats the settings
 * row into the General section.
 * @module @deepseek-ai/dsh-client-ui-anime-theme/client
 */
import { DEFAULT_ANIME_THEME_SETTINGS, } from "../theme-settings.js";
import { AnimeThemeRow } from "./AnimeThemeRow.js";
import { createAnimeThemeRowStore } from "./theme-store.js";
import { buildOverrides } from "./theme-engine.js";
import { applyDepth, createDepthStyle } from "./background.js";
import { NS, en, zh } from "./locales.js";
/** Override-layer source identity (one layer, replaced on every re-apply). */
const OVERRIDE_SOURCE = 'ui-anime-theme';
/** Same-origin API prefix (spelled here: the host half owns the routes module). */
const THEME_API_PREFIX = '/api/ui-anime-theme';
/** Poll interval for the host section snapshot. */
const POLL_MS = 800;
/** Debounce window before pending slider writes flush to the host. */
const FLUSH_MS = 250;
/** Required services: the theme service, the locale surface, and the row slot. */
export const inject = ['slots', 'theme', 'locale'];
/**
 * Persist one section field through the host write route. The API gateway
 * refuses both reads and writes of non-whitelisted namespaces to the Web
 * client, so this section rides the host's own route family instead of
 * `settingsScope`; the host calls the settings service in-process.
 * @param field - the section field to write.
 * @param value - the JSON value to store.
 * @returns settlement after the write request completes.
 */
function writeSection(field, value) {
    return fetch(`${THEME_API_PREFIX}/set-section`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ field, value }),
    }).then(() => { });
}
/**
 * Client plugin body: drive the tints + depth from the polled section
 * snapshot, and seat the settings row.
 * @param ctx - client root context.
 */
export function apply(ctx) {
    ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'ui-anime-theme: dictionaries');
    // The durable section rides the host's own read route (the gateway filters
    // non-whitelisted namespaces out of settings.describe), so the client keeps
    // the latest snapshot here. Slider drags update it optimistically (pending
    // fields overlay the polled authority) and flush to the host on a debounce,
    // so dragging never waits on the network.
    let section = { ...DEFAULT_ANIME_THEME_SETTINGS };
    let pending = {};
    // Depth rule element owning the `#root` backdrop-filter.
    const depthStyle = createDepthStyle();
    ctx.effect(() => {
        document.head.append(depthStyle);
        return () => {
            depthStyle.remove();
        };
    }, 'ui-anime-theme: depth surface');
    // One re-apply pipeline: recompose the region tints + depth from the
    // section snapshot, then mirror the row store. Drag ticks coalesce through
    // one requestAnimationFrame so the visual recompute runs at most once per
    // frame instead of once per input event.
    const store = createAnimeThemeRowStore();
    let bound;
    let overrideDispose;
    let revision = 0;
    let rafId;
    const applySection = () => {
        const current = section;
        revision += 1;
        overrideDispose?.();
        overrideDispose = undefined;
        if (current.enabled) {
            overrideDispose = ctx.theme.overrideTokens(OVERRIDE_SOURCE, buildOverrides(current));
            applyDepth(depthStyle, current.depth);
        }
        else {
            depthStyle.textContent = '';
        }
        bound?.sync({ ...current }, revision);
    };
    const scheduleApply = () => {
        if (rafId !== undefined)
            return;
        rafId = requestAnimationFrame(() => {
            rafId = undefined;
            applySection();
        });
    };
    // Debounced flush: batched set-section writes for the pending fields, then
    // a re-poll so the authoritative section catches up.
    let flushTimer;
    const flushPending = () => {
        flushTimer = undefined;
        const patch = pending;
        pending = {};
        const writes = Object.entries(patch).map(([field, value]) => writeSection(field, value));
        void Promise.all(writes).then(() => { pollNow(); }, () => { });
    };
    // Poll the host section snapshot while the tab is visible; re-apply only
    // when the merged section (authority + pending) actually moved.
    let sectionSnapshot = JSON.stringify(DEFAULT_ANIME_THEME_SETTINGS);
    const pollNow = () => {
        void fetch(`${THEME_API_PREFIX}/state`).then(async (response) => {
            if (!response.ok)
                return;
            const body = await response.json();
            if (!body.ok || body.section === undefined)
                return;
            const merged = { ...body.section, ...pending };
            const encoded = JSON.stringify(merged);
            if (encoded === sectionSnapshot)
                return;
            sectionSnapshot = encoded;
            section = merged;
            scheduleApply();
        }, () => {
            // A transport error is transient; the next poll resyncs.
        });
    };
    ctx.effect(() => {
        let timer;
        const stop = () => {
            if (timer !== undefined) {
                window.clearInterval(timer);
                timer = undefined;
            }
        };
        const start = () => {
            if (timer === undefined && document.visibilityState === 'visible') {
                timer = window.setInterval(pollNow, POLL_MS);
            }
        };
        const onVisibility = () => {
            if (document.visibilityState === 'visible') {
                pollNow();
                start();
            }
            else {
                stop();
            }
        };
        start();
        document.addEventListener('visibilitychange', onVisibility);
        return () => {
            stop();
            document.removeEventListener('visibilitychange', onVisibility);
            if (flushTimer !== undefined)
                window.clearTimeout(flushTimer);
            if (rafId !== undefined)
                cancelAnimationFrame(rafId);
        };
    }, 'ui-anime-theme: poll');
    pollNow();
    applySection();
    const injected = (actions) => {
        bound = actions;
        applySection();
        // Optimistic write: the merged section updates immediately (coalesced to
        // one rAF recompute) and the debounced flush persists it to the host.
        const writeField = (field, value) => {
            pending[field] = value;
            section = { ...section, [field]: value };
            const encoded = JSON.stringify(section);
            if (encoded !== sectionSnapshot) {
                sectionSnapshot = encoded;
                scheduleApply();
            }
            if (flushTimer !== undefined)
                window.clearTimeout(flushTimer);
            flushTimer = window.setTimeout(flushPending, FLUSH_MS);
        };
        return {
            setField: (field, value) => { writeField(field, value); },
            applyPreset: (preset) => {
                writeField('sidebarColor', preset.sidebarColor);
                writeField('chatColor', preset.chatColor);
                writeField('inputColor', preset.inputColor);
                writeField('tintDepth', preset.tintDepth);
            },
            reset: () => {
                for (const [field, value] of Object.entries(DEFAULT_ANIME_THEME_SETTINGS)) {
                    writeField(field, value);
                }
            },
        };
    };
    ctx.slots.inject('settings.general.item', () => ctx.slots.register({
        name: 'settings.general.item',
        id: 'anime-theme',
        order: 20,
        store,
        locale: NS,
        inject: injected,
    }, AnimeThemeRow));
}
//# sourceMappingURL=index.js.map