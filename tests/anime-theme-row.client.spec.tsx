// @vitest-environment jsdom
/** AnimeThemeRow behavior: three tintable region cards (color + translucency
 * + brightness), the depth slider, the enable switch, and reset. */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createSnapshotStore, type SessionListState, type WorkspaceListState } from '@deepseek-ai/dsh-client-runtime/client'
import { bindSnapshotSelector } from '@deepseek-ai/dsh-client-web-react'
import { AnimeThemeRow, type AnimeThemeRowComponentProps, type AnimeThemeRowInjected } from '../src/client/AnimeThemeRow.tsx'
import { createAnimeThemeRowStore } from '../src/client/theme-store.ts'
import { DEFAULT_ANIME_THEME_SETTINGS } from '../src/theme-settings.ts'
import type { AnimeThemeSettings } from '../src/theme-settings.ts'

afterEach(cleanup)

const COPY: Record<string, string> = {
  'settings.title': 'Custom Theme',
  'row.enabled': 'Enabled',
  'row.hint': 'hint',
  'row.presets': 'Presets',
  'preset.pink': 'Anime Pink',
  'preset.mint': 'Mint Green',
  'preset.coder': 'Coder Dark',
  'region.sidebar': 'Sidebar',
  'region.chat': 'Chat area',
  'region.input': 'Input box',
  'row.color': 'Color',
  'row.transparency': 'Transparency',
  'row.brightness': 'Brightness',
  'row.depth': 'Depth',
  'row.reset': 'Reset',
}

const SECTION: AnimeThemeSettings = {
  ...DEFAULT_ANIME_THEME_SETTINGS,
  sidebarColor: '#0a1628', sidebarAlpha: 40, sidebarBrightness: 90,
  chatColor: '#ffffff', chatAlpha: 10, chatBrightness: 110,
  inputColor: '#10203a', inputAlpha: 25, inputBrightness: 100,
  depth: 20,
}

function emptySessions() {
  const store = createSnapshotStore<SessionListState>(
    { ids: [], byId: {}, current: undefined, phase: 'ready', subagentsByParent: {}, jobsBySession: {}, currentAddress: undefined })
  return bindSnapshotSelector(store)
}
function emptyWorkspaces() {
  const store = createSnapshotStore<WorkspaceListState>({
    items: [], archivedSessionIds: [], state: 'idle', phase: 'ready', error: null,
    baselinesReady: true, recentWorkspaceId: undefined,
  })
  return bindSnapshotSelector(store)
}

function mount(section: AnimeThemeSettings = SECTION) {
  const store = createAnimeThemeRowStore().create()
  store.actions.sync(section, 0)
  const actions: AnimeThemeRowInjected = { setField: vi.fn(), applyPreset: vi.fn(), reset: vi.fn() }
  const props: AnimeThemeRowComponentProps = {
    useSessions: emptySessions(),
    useWorkspaces: emptyWorkspaces(),
    useStore: bindSnapshotSelector(store),
    actions: store.actions,
    t: (key: string) => COPY[key] ?? key,
    ...actions,
  }
  render(<AnimeThemeRow {...props} />)
  return { store, actions }
}

describe('AnimeThemeRow', () => {
  it('renders the title, presets, and the three region cards with their controls', () => {
    mount()
    expect(screen.getByText('Custom Theme')).toBeDefined()
    expect(screen.getByText('Presets')).toBeDefined()
    expect(screen.getByRole('button', { name: 'Anime Pink' })).toBeDefined()
    expect(screen.getByRole('button', { name: 'Mint Green' })).toBeDefined()
    expect(screen.getByRole('button', { name: 'Coder Dark' })).toBeDefined()
    expect(screen.getByText('Sidebar')).toBeDefined()
    expect(screen.getByText('Chat area')).toBeDefined()
    expect(screen.getByText('Input box')).toBeDefined()
    // Three region color pickers + 3×2 region sliders + tint depth + depth.
    expect(document.querySelectorAll('input[type="color"]')).toHaveLength(3)
    expect(screen.getAllByRole('slider')).toHaveLength(8)
    expect(screen.getAllByRole('checkbox')).toHaveLength(1)
  })

  it('collapses to the title, switch, and hint while disabled', () => {
    mount({ ...SECTION, enabled: false })
    expect(screen.getByText('Custom Theme')).toBeDefined()
    expect(screen.getByText('hint')).toBeDefined()
    expect(screen.getAllByRole('checkbox')).toHaveLength(1)
    // The tuning surface is hidden until enabled.
    expect(document.querySelectorAll('input[type="color"]')).toHaveLength(0)
    expect(screen.queryAllByRole('slider')).toHaveLength(0)
    expect(screen.queryByText('Presets')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Reset' })).toBeNull()
  })

  it('preset buttons drive applyPreset with the shipped presets', () => {
    const b = mount()
    fireEvent.click(screen.getByRole('button', { name: 'Anime Pink' }))
    expect(b.actions.applyPreset).toHaveBeenCalledWith(expect.objectContaining({ id: 'pink' }))
    fireEvent.click(screen.getByRole('button', { name: 'Mint Green' }))
    expect(b.actions.applyPreset).toHaveBeenCalledWith(expect.objectContaining({ id: 'mint' }))
    fireEvent.click(screen.getByRole('button', { name: 'Coder Dark' }))
    expect(b.actions.applyPreset).toHaveBeenCalledWith(expect.objectContaining({ id: 'coder' }))
  })

  it('region color pickers drive setField with their section fields', () => {
    const b = mount()
    const pickers = document.querySelectorAll('input[type="color"]')
    fireEvent.change(pickers[0]!, { target: { value: '#abcdef' } })
    expect(b.actions.setField).toHaveBeenCalledWith('sidebarColor', '#abcdef')
    fireEvent.change(pickers[1]!, { target: { value: '#123456' } })
    expect(b.actions.setField).toHaveBeenCalledWith('chatColor', '#123456')
    fireEvent.change(pickers[2]!, { target: { value: '#654321' } })
    expect(b.actions.setField).toHaveBeenCalledWith('inputColor', '#654321')
  })

  it('region sliders drive setField with numeric values in row order', () => {
    const b = mount()
    const sliders = screen.getAllByRole('slider')
    // Row order: sidebar alpha, sidebar brightness, chat alpha, chat brightness,
    // input alpha, input brightness, tint depth, depth.
    fireEvent.change(sliders[0]!, { target: { value: '55' } })
    expect(b.actions.setField).toHaveBeenCalledWith('sidebarAlpha', 55)
    fireEvent.change(sliders[1]!, { target: { value: '95' } })
    expect(b.actions.setField).toHaveBeenCalledWith('sidebarBrightness', 95)
    fireEvent.change(sliders[2]!, { target: { value: '12' } })
    expect(b.actions.setField).toHaveBeenCalledWith('chatAlpha', 12)
    fireEvent.change(sliders[3]!, { target: { value: '120' } })
    expect(b.actions.setField).toHaveBeenCalledWith('chatBrightness', 120)
    fireEvent.change(sliders[4]!, { target: { value: '30' } })
    expect(b.actions.setField).toHaveBeenCalledWith('inputAlpha', 30)
    fireEvent.change(sliders[5]!, { target: { value: '85' } })
    expect(b.actions.setField).toHaveBeenCalledWith('inputBrightness', 85)
    fireEvent.change(sliders[6]!, { target: { value: '70' } })
    expect(b.actions.setField).toHaveBeenCalledWith('tintDepth', 70)
    fireEvent.change(sliders[7]!, { target: { value: '60' } })
    expect(b.actions.setField).toHaveBeenCalledWith('depth', 60)
  })

  it('the enable switch drives setField', () => {
    const b = mount()
    fireEvent.click(screen.getByRole('checkbox'))
    expect(b.actions.setField).toHaveBeenCalledWith('enabled', false)
  })

  it('the reset button drives reset', () => {
    const b = mount()
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    expect(b.actions.reset).toHaveBeenCalledOnce()
  })

  it('control values follow the store mirror', () => {
    const b = mount(SECTION)
    const sliders = screen.getAllByRole('slider') as HTMLInputElement[]
    expect(sliders[0]!.value).toBe('40')
    expect(sliders[6]!.value).toBe('0')
    expect(sliders[7]!.value).toBe('20')
    const pickers = document.querySelectorAll('input[type="color"]') as NodeListOf<HTMLInputElement>
    expect(pickers[0]!.value).toBe('#0a1628')
    act(() => { b.store.actions.sync({ ...SECTION, depth: 60 }, 1) })
    const afterSync = screen.getAllByRole('slider')[7] as HTMLInputElement
    expect(afterSync.value).toBe('60')
  })

  it('stale store syncs are dropped by the revision guard', () => {
    const b = mount(SECTION)
    act(() => { b.store.actions.sync({ ...SECTION, depth: 99 }, 0) })
    expect(b.store.getSnapshot().section.depth).toBe(SECTION.depth)
  })
})
