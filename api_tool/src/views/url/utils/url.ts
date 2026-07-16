import { i18n } from '@/i18n'

export type UrlEncodeMode = 'component' | 'uri'

export function encodeUrl(text: string, mode: UrlEncodeMode = 'component'): string {
  return mode === 'uri' ? encodeURI(text) : encodeURIComponent(text)
}

export function decodeUrl(text: string, mode: UrlEncodeMode = 'component'): string {
  const trimmed = text.trim()
  if (!trimmed) {
    throw new Error(i18n.global.t('errors.decodeInputRequired'))
  }
  try {
    return mode === 'uri' ? decodeURI(trimmed) : decodeURIComponent(trimmed)
  } catch {
    throw new Error(i18n.global.t('errors.urlDecodeFailed'))
  }
}

export interface QueryPair {
  key: string
  value: string
}

/** 从完整 URL 或 query 字符串中解析参数 */
export function parseQuery(input: string): QueryPair[] {
  const trimmed = input.trim()
  if (!trimmed) return []

  let query = trimmed
  try {
    if (/^https?:\/\//i.test(trimmed)) {
      query = new URL(trimmed).searchParams.toString()
    } else if (trimmed.includes('?')) {
      query = trimmed.slice(trimmed.indexOf('?') + 1)
    }
  } catch {
    // 不是合法 URL 时，按纯 query 处理
  }

  if (query.startsWith('?')) query = query.slice(1)
  if (!query) return []

  return query.split('&').filter(Boolean).map((part) => {
    const eq = part.indexOf('=')
    if (eq === -1) {
      return { key: safeDecode(part), value: '' }
    }
    return {
      key: safeDecode(part.slice(0, eq)),
      value: safeDecode(part.slice(eq + 1)),
    }
  })
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value.replace(/\+/g, ' '))
  } catch {
    return value
  }
}
