/**
 * Anime theme host routes — a same-origin read and write pair. The API gateway
 * only exposes whitelisted settings namespaces to the Web client, so both
 * browser reads and writes to `ui-anime-theme` are refused (`settings-not-
 * exposed`); these routes serve the section and call the settings service
 * in-process instead, which is always allowed.
 * @module @deepseek-ai/dsh-client-ui-anime-theme/routes
 */
import { settingsNamespace } from '@deepseek-ai/dsh-settings';
import { ANIME_THEME_NAMESPACE } from "./theme-settings.js";
/** Browser-facing base path of the anime theme API. */
export const THEME_API_PREFIX = '/api/ui-anime-theme';
/** Section fields the settings surface may write through the route. */
export const WRITABLE_FIELDS = [
    'enabled',
    'sidebarColor', 'sidebarAlpha', 'sidebarBrightness',
    'chatColor', 'chatAlpha', 'chatBrightness',
    'inputColor', 'inputAlpha', 'inputBrightness',
    'tintDepth',
    'depth',
];
/** Write one JSON response. */
function json(res, status, body) {
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(body));
}
/** Read a JSON request body (bounded). */
function readJsonBody(req) {
    return new Promise((resolve, reject) => {
        let size = 0;
        const chunks = [];
        req.on('data', (chunk) => {
            size += chunk.length;
            /* v8 ignore next 4 -- 1MB payloads are unreachable for a settings write */
            if (size > 1024 * 1024) {
                reject(new Error('body-too-large'));
                queueMicrotask(() => req.destroy());
                return;
            }
            chunks.push(chunk);
        });
        req.on('end', () => {
            if (chunks.length === 0) {
                resolve({});
                return;
            }
            try {
                const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
                resolve(typeof parsed === 'object' && parsed !== null ? parsed : {});
            }
            catch {
                reject(new Error('invalid-json'));
            }
        });
        req.on('error', reject);
    });
}
/**
 * Build the settings read + write routes.
 * @param ctx - host context whose settings service the write route drives.
 * @param getSection - thunk returning the authoritative section (host scope).
 * @returns the route list for `webServer.register`.
 */
export function makeThemeRoutes(ctx, getSection) {
    return [{
            kind: 'exact',
            path: `${THEME_API_PREFIX}/state`,
            handler: (req, res) => {
                if (req.method !== 'GET') {
                    json(res, 405, { ok: false, error: 'method-not-allowed' });
                    return;
                }
                json(res, 200, { ok: true, section: getSection() });
            },
        }, {
            kind: 'exact',
            path: `${THEME_API_PREFIX}/set-section`,
            handler: (req, res) => {
                if (req.method !== 'POST') {
                    json(res, 405, { ok: false, error: 'method-not-allowed' });
                    return Promise.resolve();
                }
                return readJsonBody(req).then((body) => {
                    const field = body.field;
                    const settings = ctx.get('settings');
                    if (typeof field !== 'string' || !WRITABLE_FIELDS.includes(field)) {
                        json(res, 200, { ok: false, error: 'invalid-field' });
                        return;
                    }
                    if (settings === undefined) {
                        json(res, 200, { ok: false, error: 'settings-absent' });
                        return;
                    }
                    return settings.update(settingsNamespace(ANIME_THEME_NAMESPACE), { [field]: body.value }).then(() => { json(res, 200, { ok: true }); }, (error) => {
                        json(res, 200, { ok: false, error: error instanceof Error ? error.message : String(error) });
                    });
                }, (error) => {
                    // readJsonBody rejects only with Error instances; the String arm is a
                    // defensive fallback for a future non-Error rejection.
                    /* v8 ignore next 2 -- rejection is always an Error today */
                    json(res, 400, { ok: false, error: error instanceof Error ? error.message : String(error) });
                });
            },
        }];
}
//# sourceMappingURL=routes.js.map