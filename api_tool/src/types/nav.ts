export type NavKey =
  | 'api'
  | 'json'
  | 'base64'
  | 'url'
  | 'timestamp'
  | 'jwt'
  | 'hash'
  | 'uuid'
  | 'regex'
  | 'diff'
  | 'color'

export interface NavItem {
  key: NavKey
  to: string
}

/** 左侧导航与路由共用的菜单配置（文案走 i18n：nav.{key} / nav.{key}Desc） */
export const NAV_ITEMS: NavItem[] = [
  { key: 'api', to: '/api' },
  { key: 'json', to: '/json' },
  { key: 'base64', to: '/base64' },
  { key: 'url', to: '/url' },
  { key: 'timestamp', to: '/timestamp' },
  { key: 'jwt', to: '/jwt' },
  { key: 'hash', to: '/hash' },
  { key: 'uuid', to: '/uuid' },
  { key: 'regex', to: '/regex' },
  { key: 'diff', to: '/diff' },
  { key: 'color', to: '/color' },
]
