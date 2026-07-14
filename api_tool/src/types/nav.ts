export type NavKey = 'api' | 'json'

export interface NavItem {
  key: NavKey
  to: string
  label: string
  description: string
}
