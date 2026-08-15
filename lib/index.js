import { installSettingsSection, settingsNamespace } from "@deepseek-ai/dsh-settings";
import z from "@deepseek-ai/schemastery";
//#region lib/types/theme-settings.js
/** Durable ui-anime-theme settings shared by the Host section and the browser scope. */
/** Settings namespace owned by the custom theme plugin. */
const ANIME_THEME_NAMESPACE = "ui-anime-theme";
/** Default section value; also the composition `base` layer. */
const DEFAULT_ANIME_THEME_SETTINGS = {
	enabled: true,
	sidebarColor: "#eef1f5",
	sidebarAlpha: 0,
	sidebarBrightness: 100,
	chatColor: "#ffffff",
	chatAlpha: 0,
	chatBrightness: 100,
	inputColor: "#ffffff",
	inputAlpha: 0,
	inputBrightness: 100,
	tintDepth: 0,
	depth: 20
};
/** CSS color values the row color pickers produce (#rrggbb). */
const COLOR_PATTERN = /^#[0-9a-f]{6}$/i;
/** Durable section schema; also the wire envelope the browser scope validates against. */
const AnimeThemeSettingsSchema = z.object({
	enabled: z.boolean().default(true),
	sidebarColor: z.string().pattern(COLOR_PATTERN).default("#eef1f5"),
	sidebarAlpha: z.number().min(0).max(100).default(0),
	sidebarBrightness: z.number().min(80).max(130).default(100),
	chatColor: z.string().pattern(COLOR_PATTERN).default("#ffffff"),
	chatAlpha: z.number().min(0).max(100).default(0),
	chatBrightness: z.number().min(80).max(130).default(100),
	inputColor: z.string().pattern(COLOR_PATTERN).default("#ffffff"),
	inputAlpha: z.number().min(0).max(100).default(0),
	inputBrightness: z.number().min(80).max(130).default(100),
	tintDepth: z.number().min(0).max(100).default(0),
	depth: z.number().min(0).max(100).default(20)
});
//#endregion
//#region lib/types/routes.js
/**
* Anime theme host routes — a same-origin read and write pair. The API gateway
* only exposes whitelisted settings namespaces to the Web client, so both
* browser reads and writes to `ui-anime-theme` are refused (`settings-not-
* exposed`); these routes serve the section and call the settings service
* in-process instead, which is always allowed.
* @module @deepseek-ai/dsh-client-ui-anime-theme/routes
*/
/** Browser-facing base path of the anime theme API. */
const THEME_API_PREFIX = "/api/ui-anime-theme";
/** Section fields the settings surface may write through the route. */
const WRITABLE_FIELDS = [
	"enabled",
	"sidebarColor",
	"sidebarAlpha",
	"sidebarBrightness",
	"chatColor",
	"chatAlpha",
	"chatBrightness",
	"inputColor",
	"inputAlpha",
	"inputBrightness",
	"tintDepth",
	"depth"
];
/** Write one JSON response. */
function json(res, status, body) {
	res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
	res.end(JSON.stringify(body));
}
/** Read a JSON request body (bounded). */
function readJsonBody(req) {
	return new Promise((resolve, reject) => {
		let size = 0;
		const chunks = [];
		req.on("data", (chunk) => {
			size += chunk.length;
			/* v8 ignore next 4 -- 1MB payloads are unreachable for a settings write */
			if (size > 1024 * 1024) {
				reject(/* @__PURE__ */ new Error("body-too-large"));
				queueMicrotask(() => req.destroy());
				return;
			}
			chunks.push(chunk);
		});
		req.on("end", () => {
			if (chunks.length === 0) {
				resolve({});
				return;
			}
			try {
				const parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
				resolve(typeof parsed === "object" && parsed !== null ? parsed : {});
			} catch {
				reject(/* @__PURE__ */ new Error("invalid-json"));
			}
		});
		req.on("error", reject);
	});
}
/**
* Build the settings read + write routes.
* @param ctx - host context whose settings service the write route drives.
* @param getSection - thunk returning the authoritative section (host scope).
* @returns the route list for `webServer.register`.
*/
function makeThemeRoutes(ctx, getSection) {
	return [{
		kind: "exact",
		path: `${THEME_API_PREFIX}/state`,
		handler: (req, res) => {
			if (req.method !== "GET") {
				json(res, 405, {
					ok: false,
					error: "method-not-allowed"
				});
				return;
			}
			json(res, 200, {
				ok: true,
				section: getSection()
			});
		}
	}, {
		kind: "exact",
		path: `${THEME_API_PREFIX}/set-section`,
		handler: (req, res) => {
			if (req.method !== "POST") {
				json(res, 405, {
					ok: false,
					error: "method-not-allowed"
				});
				return Promise.resolve();
			}
			return readJsonBody(req).then((body) => {
				const field = body.field;
				const settings = ctx.get("settings");
				if (typeof field !== "string" || !WRITABLE_FIELDS.includes(field)) {
					json(res, 200, {
						ok: false,
						error: "invalid-field"
					});
					return;
				}
				if (settings === void 0) {
					json(res, 200, {
						ok: false,
						error: "settings-absent"
					});
					return;
				}
				return settings.update(settingsNamespace(ANIME_THEME_NAMESPACE), { [field]: body.value }).then(() => {
					json(res, 200, { ok: true });
				}, (error) => {
					json(res, 200, {
						ok: false,
						error: error instanceof Error ? error.message : String(error)
					});
				});
			}, (error) => {
				/* v8 ignore next 2 -- rejection is always an Error today */
				json(res, 400, {
					ok: false,
					error: error instanceof Error ? error.message : String(error)
				});
			});
		}
	}];
}
//#endregion
//#region lib/types/index.js
/**
* Anime theme engine host half: registers the durable settings section the
* browser half binds and re-judges derived state on change. P1 adds the
* browser theme registrations and the background surface; P0 establishes the
* settings seam so the section exists before the client binds it.
* @module @deepseek-ai/dsh-client-ui-anime-theme
*/
/** Stable cordis plugin name (matches cordis.patch.yml insert id). */
const name = "ui-anime-theme";
/** Service dependencies of the host half. */
const inject = ["webServer"];
/**
* Host plugin body: register the durable section, then re-judge on change.
* Also serves the same-origin settings write route — the API gateway only
* exposes whitelisted namespaces to the Web client, so the settings surface
* writes through this route, which drives the settings service in-process.
*/
function apply(ctx) {
	/* v8 ignore next -- the initializer is replaced by installSettingsSection's setSource before any read */
	let current = () => DEFAULT_ANIME_THEME_SETTINGS;
	installSettingsSection(ctx, settingsNamespace(ANIME_THEME_NAMESPACE), AnimeThemeSettingsSchema, DEFAULT_ANIME_THEME_SETTINGS, {
		setSource: (source) => {
			current = source;
		},
		onChange: () => {
			current();
		}
	});
	ctx.effect(() => {
		const disposers = makeThemeRoutes(ctx, () => current()).map((route) => ctx.webServer.register(route));
		return () => {
			for (const dispose of disposers) dispose();
		};
	}, "ui-anime-theme: settings read + write route");
}
//#endregion
export { ANIME_THEME_NAMESPACE, THEME_API_PREFIX, WRITABLE_FIELDS, apply, inject, name };
