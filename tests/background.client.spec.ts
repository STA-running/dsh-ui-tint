// @vitest-environment jsdom
/** Depth surface DOM: style element factory, painting, and the depth math. */
import { afterEach, describe, expect, it } from 'vitest'
import { applyDepth, createDepthStyle, depthBlur, depthSaturation } from '../src/client/background.ts'

afterEach(() => { document.head.replaceChildren() })

describe('depth surface', () => {
  it('creates the depth style element with its data attribute', () => {
    expect(createDepthStyle().getAttribute('data-ui-anime-depth')).toBe('')
  })

  it('writes an empty rule at depth zero and a backdrop-filter rule otherwise', () => {
    const style = createDepthStyle()
    applyDepth(style, 0)
    expect(style.textContent).toBe('')
    applyDepth(style, 50)
    expect(style.textContent).toContain('backdrop-filter:blur(16px) saturate(120%)')
  })

  it('maps depth to bounded blur and saturation', () => {
    expect(depthBlur(0)).toBe(0)
    expect(depthBlur(100)).toBe(32)
    expect(depthBlur(200)).toBe(32)
    expect(depthBlur(-5)).toBe(0)
    expect(depthSaturation(0)).toBe(100)
    expect(depthSaturation(100)).toBe(140)
    expect(depthSaturation(-5)).toBe(100)
  })
})
