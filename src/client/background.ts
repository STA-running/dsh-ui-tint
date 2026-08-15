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
export function depthBlur(depth: number): number {
  return Math.round((Math.min(100, Math.max(0, depth)) / 100) * 32)
}

/** Depth intensity to backdrop saturation, percent (0–100 → 100–140%).
 * @param depth - the depth slider value.
 * @returns the saturation percent.
 */
export function depthSaturation(depth: number): number {
  return Math.round(100 + (Math.min(100, Math.max(0, depth)) / 100) * 40)
}

/** The depth style element's data attribute (for specs and debugging). */
export const DEPTH_STYLE_ATTR = 'data-ui-anime-depth'

/** Create the depth rule element owning the `#root` backdrop-filter.
 * @returns the depth style element.
 */
export function createDepthStyle(): HTMLStyleElement {
  const style = document.createElement('style')
  style.setAttribute(DEPTH_STYLE_ATTR, '')
  return style
}

/**
 * Paint one depth value onto the depth style element (empty rule at 0).
 * @param style - the depth style element.
 * @param depth - the depth slider value.
 */
export function applyDepth(style: HTMLStyleElement, depth: number): void {
  if (depth <= 0) {
    style.textContent = ''
    return
  }
  style.textContent = `#root{backdrop-filter:blur(${String(depthBlur(depth))}px) saturate(${String(depthSaturation(depth))}%)}`
}
