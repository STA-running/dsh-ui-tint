/**
 * Pure custom-theme engine helpers: parse CSS colors, derive one region's
 * tinted value from its color + translucency + brightness, and build the
 * `overrideTokens` layer that paints the three main-frame regions. DOM-free
 * so the tint math is unit-testable.
 * @module @deepseek-ai/dsh-client-ui-anime-theme/client/theme-engine
 */
import type { ThemeTokenOverrides } from '@deepseek-ai/dsh-client-ui-theme/client';
import { type AnimeThemeSettings, type ThemeRegion } from '../theme-settings.ts';
/** The alias token each region paints (light and dark share the tint). */
export declare const REGION_TOKENS: Readonly<Record<ThemeRegion, string>>;
/** One parsed RGB color. */
export interface RgbColor {
    /** Red channel, 0–255. */
    r: number;
    /** Green channel, 0–255. */
    g: number;
    /** Blue channel, 0–255. */
    b: number;
}
/** Parse a #rgb / #rrggbb / rgb() / rgba() color into channels.
 * @param color - the CSS color to parse.
 * @returns the channels, or undefined when unparseable.
 */
export declare function parseColor(color: string): RgbColor | undefined;
/** Clamp one channel to 0–255.
 * @param value - the raw channel value.
 * @returns the clamped channel.
 */
export declare function clampChannel(value: number): number;
/** Clamp a percent alpha to [0, 1], defaulting invalid values to 1.
 * @param alpha - the alpha to clamp.
 * @returns the clamped alpha in [0, 1].
 */
export declare function clampAlpha(alpha: number): number;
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
export declare function tinted(color: string, alphaPercent: number, brightnessPercent: number): string;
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
export declare function adaptiveColor(color: string, scheme: 'light' | 'dark', vividPercent?: number): string;
/** Convert RGB channels to HSL (h in degrees, s/l in [0, 1]).
 * @param r - red channel.
 * @param g - green channel.
 * @param b - blue channel.
 * @returns the HSL triple.
 */
export declare function rgbToHsl(r: number, g: number, b: number): {
    h: number;
    s: number;
    l: number;
};
/** Convert an HSL triple to a CSS rgb() string (s/l in [0, 1]).
 * @param h - hue in degrees.
 * @param s - saturation.
 * @param l - lightness.
 * @returns the CSS color.
 */
export declare function hslToCss(h: number, s: number, l: number): string;
/**
 * Build the `overrideTokens` layer for one section: each region's painted tint
 * on its alias token, adapted per color scheme so the scheme's own text stays
 * readable on the tint (light scheme lifts dark colors, dark scheme drops
 * light colors).
 * @param section - the durable custom-theme section.
 * @returns the override layer; one token per region.
 */
export declare function buildOverrides(section: AnimeThemeSettings): ThemeTokenOverrides;
//# sourceMappingURL=theme-engine.d.ts.map