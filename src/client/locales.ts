/** `ui-anime-theme` namespace dictionaries (the custom theme settings surface copy). */

/** Simplified Chinese dictionary (the key-set source of truth). */
export const zh = {
  'settings.title': '自定义主题',
  'row.enabled': '启用主题插件',
  'row.hint': '分别调整侧边栏、聊天区与对话框的色调',
  'row.presets': '预设色调',
  'preset.pink': '二次元粉',
  'preset.mint': '薄荷绿',
  'preset.coder': '程序员灰黑',
  'region.sidebar': '侧边栏区域',
  'region.chat': '聊天区域',
  'region.input': '对话框区域',
  'row.color': '色调',
  'row.transparency': '透明度',
  'row.brightness': '亮度',
  'row.tintDepth': '颜色深度',
  'row.depth': '面板深度',
  'row.reset': '恢复默认',
} satisfies Record<string, string>

/** The ui-anime-theme namespace key union. */
export type AnimeThemeKey = keyof typeof zh

/** English dictionary, checked complete against the zh key set. */
export const en = {
  'settings.title': 'Custom Theme',
  'row.enabled': 'Enable theme plugin',
  'row.hint': 'Tint the sidebar, the chat area, and the input box independently',
  'row.presets': 'Preset tints',
  'preset.pink': 'Anime Pink',
  'preset.mint': 'Mint Green',
  'preset.coder': 'Coder Dark',
  'region.sidebar': 'Sidebar',
  'region.chat': 'Chat area',
  'region.input': 'Input box',
  'row.color': 'Color',
  'row.transparency': 'Transparency',
  'row.brightness': 'Brightness',
  'row.tintDepth': 'Tint depth',
  'row.depth': 'Panel depth',
  'row.reset': 'Reset to default',
} satisfies Record<AnimeThemeKey, string>

/** Locale namespace of the custom theme surface. */
export const NS = 'ui-anime-theme'
