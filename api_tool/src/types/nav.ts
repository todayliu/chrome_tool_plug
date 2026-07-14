export type NavKey = 'api' | 'json' | 'base64' | 'url' | 'timestamp' | 'jwt'

export interface NavItem {
  key: NavKey
  to: string
  label: string
  description: string
}

/** 左侧导航与路由共用的菜单配置 */
export const NAV_ITEMS: NavItem[] = [
  {
    key: 'api',
    to: '/api',
    label: 'API 请求',
    description: '发送与调试接口',
  },
  {
    key: 'json',
    to: '/json',
    label: 'JSON 格式化',
    description: '美化与压缩 JSON',
  },
  {
    key: 'base64',
    to: '/base64',
    label: 'Base64',
    description: '文本编解码',
  },
  {
    key: 'url',
    to: '/url',
    label: 'URL 编解码',
    description: '编码解码与参数',
  },
  {
    key: 'timestamp',
    to: '/timestamp',
    label: '时间戳转换',
    description: '时间与时间戳互转',
  },
  {
    key: 'jwt',
    to: '/jwt',
    label: 'JWT 解析',
    description: '查看 Header / Payload',
  },
]
