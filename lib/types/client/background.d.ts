/**
 * Depth surface DOM: the rule element owning the `#root` backdrop-filter.
 * Pure DOM writes; the engine computes the blur, this module owns the element.
 * Dispose removes exactly what was created.
 * @module @deepseek-ai/dsh-client-ui-anime-theme/client/background
 */
/** Depth intensity to backdrop blur, px (0–100 → 0–32px).
 * @param depth - the depth slider value.
 * @returns the blur radius in px.
 */
export declare function depthBlur(depth: number): number;
/** Depth intensity to backdrop saturation, percent (0–100 → 100–140%).
 * @param depth - the depth slider value.
 * @returns the saturation percent.
 */
export declare function depthSaturation(depth: number): number;
/** The depth style element's data attribute (for specs and debugging). */
export declare const DEPTH_STYLE_ATTR = "data-ui-anime-depth";
/** Create the depth rule element owning the `#root` backdrop-filter.
 * @returns the depth style element.
 */
export declare function createDepthStyle(): HTMLStyleElement;
/**
 * Paint one depth value onto the depth style element (empty rule at 0).
 * @param style - the depth style element.
 * @param depth - the depth slider value.
 */
export declare function applyDepth(style: HTMLStyleElement, depth: number): void;
//# sourceMappingURL=background.d.ts.map