/** Durable ui-anime-theme settings shared by the Host section and the browser scope. */
import z from '@deepseek-ai/schemastery';
/** Settings namespace owned by the custom theme plugin. */
export declare const ANIME_THEME_NAMESPACE = "ui-anime-theme";
/** The three main-frame regions the surface can tint independently. */
export declare const THEME_REGIONS: readonly ["sidebar", "chat", "input"];
/** One tintable region key. */
export type ThemeRegion = typeof THEME_REGIONS[number];
/** Region tuning bounds shared by the schema and the runtime clamps. */
export declare const REGION_ALPHA_MAX = 100;
/** Largest region brightness, percent. */
export declare const REGION_BRIGHTNESS_MIN = 80;
/** Smallest region brightness, percent. */
export declare const REGION_BRIGHTNESS_MAX = 130;
/** Largest tint depth (color darkening strength), percent. */
export declare const TINT_DEPTH_MAX = 100;
/** Durable custom-theme section. */
export interface AnimeThemeSettings {
    /** Master switch for the whole custom theme surface. */
    enabled: boolean;
    /** Sidebar region tint color. */
    sidebarColor: string;
    /** Sidebar region translucency, 0–100 (0 = opaque). */
    sidebarAlpha: number;
    /** Sidebar region brightness, 80–130%. */
    sidebarBrightness: number;
    /** Chat region tint color. */
    chatColor: string;
    /** Chat region translucency, 0–100 (0 = opaque). */
    chatAlpha: number;
    /** Chat region brightness, 80–130%. */
    chatBrightness: number;
    /** Input region tint color. */
    inputColor: string;
    /** Input region translucency, 0–100 (0 = opaque). */
    inputAlpha: number;
    /** Input region brightness, 80–130%. */
    inputBrightness: number;
    /** Tint depth: color darkening strength, 0–100 (0 = scheme baseline, 100 = deepest). */
    tintDepth: number;
    /** Surface depth (backdrop blur/saturation intensity), 0–100. */
    depth: number;
}
/** Default section value; also the composition `base` layer. */
export declare const DEFAULT_ANIME_THEME_SETTINGS: AnimeThemeSettings;
/** Durable section schema; also the wire envelope the browser scope validates against. */
export declare const AnimeThemeSettingsSchema: z<AnimeThemeSettings>;
//# sourceMappingURL=theme-settings.d.ts.map